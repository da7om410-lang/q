import { Hono } from "hono";
import { cors } from "hono/cors";
import { 
  authMiddleware, 
  getOAuthRedirectUrl, 
  exchangeCodeForSessionToken, 
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME 
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import { CreateInvoiceSchema, CreateCreditCardSchema } from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("/*", cors());

// Auth routes
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Invoice routes
app.get("/api/invoices", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM invoices WHERE user_id = ? ORDER BY invoice_date DESC"
  )
    .bind(user.id)
    .all();

  return c.json(results);
});

app.post("/api/invoices", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const body = await c.req.json();
  
  const validation = CreateInvoiceSchema.safeParse(body);
  if (!validation.success) {
    return c.json({ error: "Invalid invoice data", issues: validation.error.issues }, 400);
  }

  const invoice = validation.data;
  
  const { results } = await c.env.DB.prepare(`
    INSERT INTO invoices (user_id, title, description, amount, currency, invoice_date, vendor_name, category, payment_method, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    RETURNING *
  `)
    .bind(
      user.id,
      invoice.title,
      invoice.description || null,
      invoice.amount,
      invoice.currency,
      invoice.invoice_date,
      invoice.vendor_name || null,
      invoice.category || null,
      invoice.payment_method || null
    )
    .all();

  return c.json(results[0]);
});

app.delete("/api/invoices/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const invoiceId = c.req.param("id");
  
  // First get the invoice to check ownership and get file info
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM invoices WHERE id = ? AND user_id = ?"
  ).bind(invoiceId, user.id).all();
  
  if (results.length === 0) {
    return c.json({ error: "Invoice not found" }, 404);
  }
  
  const invoice = results[0] as any;
  
  // Delete file from R2 if exists
  if (invoice.file_key) {
    await c.env.R2_BUCKET.delete(invoice.file_key);
  }
  
  // Delete invoice from database
  await c.env.DB.prepare(
    "DELETE FROM invoices WHERE id = ? AND user_id = ?"
  ).bind(invoiceId, user.id).run();
  
  return c.json({ success: true });
});

// File upload for invoices
app.post("/api/invoices/:id/upload", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const invoiceId = c.req.param("id");
  
  // Verify invoice ownership
  const { results } = await c.env.DB.prepare(
    "SELECT id FROM invoices WHERE id = ? AND user_id = ?"
  ).bind(invoiceId, user.id).all();
  
  if (results.length === 0) {
    return c.json({ error: "Invoice not found" }, 404);
  }
  
  const formData = await c.req.formData();
  const file = formData.get('file') as File;
  
  if (!file) {
    return c.json({ error: "No file provided" }, 400);
  }
  
  // Generate unique key for the file
  const fileKey = `invoices/${user.id}/${invoiceId}/${file.name}`;
  
  // Upload to R2
  await c.env.R2_BUCKET.put(fileKey, file, {
    httpMetadata: {
      contentType: file.type,
    },
  });
  
  // Update invoice with file info
  await c.env.DB.prepare(`
    UPDATE invoices 
    SET file_key = ?, file_name = ?, file_type = ?, updated_at = datetime('now')
    WHERE id = ? AND user_id = ?
  `)
    .bind(fileKey, file.name, file.type, invoiceId, user.id)
    .run();
  
  return c.json({ success: true, file_key: fileKey });
});

// Download invoice file
app.get("/api/files/:user_id/:invoice_id/:filename", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const userId = c.req.param("user_id");
  const invoiceId = c.req.param("invoice_id");
  const filename = c.req.param("filename");
  
  // Check if user owns this invoice
  if (user.id !== userId) {
    return c.json({ error: "Unauthorized" }, 403);
  }
  
  const fileKey = `invoices/${userId}/${invoiceId}/${filename}`;
  const object = await c.env.R2_BUCKET.get(fileKey);
  
  if (!object) {
    return c.json({ error: "File not found" }, 404);
  }
  
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  
  return c.body(object.body, { headers });
});

// Credit card routes
app.get("/api/credit-cards", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM credit_cards WHERE user_id = ? ORDER BY is_primary DESC, created_at DESC"
  )
    .bind(user.id)
    .all();

  return c.json(results);
});

app.post("/api/credit-cards", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const body = await c.req.json();
  
  const validation = CreateCreditCardSchema.safeParse(body);
  if (!validation.success) {
    return c.json({ error: "Invalid credit card data", issues: validation.error.issues }, 400);
  }

  const card = validation.data;
  const lastFour = card.card_number.slice(-4);
  
  // If this is primary, unset other primary cards
  if (card.is_primary) {
    await c.env.DB.prepare(
      "UPDATE credit_cards SET is_primary = false WHERE user_id = ?"
    ).bind(user.id).run();
  }
  
  const { results } = await c.env.DB.prepare(`
    INSERT INTO credit_cards (user_id, card_name, card_number_last_four, card_type, expiry_month, expiry_year, is_primary, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
    RETURNING *
  `)
    .bind(
      user.id,
      card.card_name,
      lastFour,
      card.card_type,
      card.expiry_month,
      card.expiry_year,
      card.is_primary
    )
    .all();

  return c.json(results[0]);
});

app.delete("/api/credit-cards/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  const cardId = c.req.param("id");
  
  const result = await c.env.DB.prepare(
    "DELETE FROM credit_cards WHERE id = ? AND user_id = ?"
  ).bind(cardId, user.id).run();
  
  if (!result.success) {
    return c.json({ error: "Credit card not found" }, 404);
  }
  
  return c.json({ success: true });
});

export default app;

# Authentication API

Node.js + Express + MongoDB (Mongoose) par based ek authentication backend. Is README mein **Register API** ka pura flow explain kiya gaya hai — request server tak kaise pahunchti hai, data database tak kaise jaata hai, aur token/cookie behind the scenes kaise kaam karte hain.

---

## 1. Project Structure

```
authentication/
├── server.js                      # Entry point - server start karta hai
└── src/
    ├── app.js                     # Express app - middleware & routes register
    ├── config/
    │   └── database.js            # MongoDB connection setup
    ├── routes/
    │   └── auth.routes.js         # API endpoints define
    ├── controller/
    │   └── auth.controller.js     # Business logic (register/login)
    └── models/
        └── user.model.js          # Mongoose schema - DB structure
```

---

## 2. Core Topics — Meaning

| Topic | Matlab (Meaning) |
|---|---|
| **Express** | Node.js ke upar bana ek framework jo HTTP server banana, routes define karna, aur middleware chain manage karna aasan banata hai. |
| **Middleware** | Ek function jo request aur response ke beech mein chalta hai (`req, res, next`). Ye request ko modify kar sakta hai ya reject kar sakta hai, phir `next()` call karke agle step tak pass karta hai. |
| **Mongoose** | MongoDB ke liye ODM (Object Data Modeling) library — ye JS objects ko MongoDB documents se map karta hai aur schema/validation deta hai. |
| **Schema/Model** | Schema batata hai document ka structure kaisa hoga (fields, types, validation). Model us schema se banaya gaya class hai jisse hum DB par CRUD operations karte hain. |
| **bcrypt** | Password ko hash (encrypt jaisa, one-way) karne wali library — plain password kabhi DB mein save nahi hota. |
| **JWT (JSON Web Token)** | Ek signed token jo user ki identity (id) ko carry karta hai, taaki server baar baar DB check kiye bina bata sake ki request kis user ki hai. |
| **Cookie** | Browser ke andar chhota sa key-value data jo server bhejta hai aur browser automatically har request ke sath wapas bhejta hai. |

---

## 3. Register API — Poora Flow (Step by Step)

**Endpoint:** `POST /api/register`

### Step 1 — Server Start (`server.js`)

```js
await connectDB();          // MongoDB se connection banta hai
app.listen(port, ...)       // Express server is port par sunna start karta hai
```

- Sabse pehle `connectDB()` call hota hai jo MongoDB se connection establish karta hai (`src/config/database.js`).
- Connection successful hone ke baad hi `app.listen()` server ko request receive karne ke liye ready karta hai.

### Step 2 — Request App tak Pahunchti Hai (`src/app.js`)

Client (Postman/frontend) jab `POST http://localhost:4000/api/register` par JSON body bhejta hai, request sabse pehle Express app ke middleware chain se guzarti hai, **top se bottom order mein**:

```js
app.use(express.json());     // 1. Body parser
app.use('/api', authRoutes); // 2. Routing
```

1. **`express.json()`** — Request ka raw body (jo bytes/stream ki tarah aata hai) parse karke JavaScript object banata hai aur `req.body` par attach karta hai. Isi wajah se ye middleware routes se **pehle** hona zaroori hai — warna `req.body` undefined milega.
2. **`app.use('/api', authRoutes)`** — `/api` prefix wali saari requests ko `auth.routes.js` mein defined router ko handle karne ke liye forward karta hai.

### Step 3 — Route Matching (`src/routes/auth.routes.js`)

```js
router.post('/register', registerController)
```

- Router dekhta hai ki request method `POST` hai aur path `/register` hai (jo `/api` ke sath mil kar `/api/register` banta hai).
- Match hone par request `registerController` function ko pass ho jaati hai.

### Step 4 — Controller Logic (`src/controller/auth.controller.js`)

Ye actual business logic hai. Step by step:

```js
let { name, email, password } = req.body;
```
- Parsed body se `name`, `email`, `password` nikale jaate hain.

```js
if (!name || !email || !password) {
  return res.status(400).json({ message: "..." });
}
```
- Validation — agar koi field missing hai to `400 Bad Request` return ho jaata hai, aage nahi badhte.

```js
let isExistUser = await UserModel.findOne({ email });
if (isExistUser) {
  return res.status(409).json({ message: "User already exists" });
}
```
- **Database Query** — Mongoose ke through MongoDB mein check hota hai ki is email se pehle se koi user to nahi hai (duplicate account rokne ke liye). `409 Conflict` agar mil gaya.

```js
let hasPassword = await bcrypt.hash(password, 10);
```
- Password ko **hash** kiya jaata hai (`10` = salt rounds — jitna zyada, utna secure but slow). Plain text password kabhi bhi DB mein store nahi hota, sirf ye hash store hota hai.

```js
let newUser = await UserModel.create({ name, email, password: hasPassword });
```
- Naya document MongoDB ke `users` collection mein insert hota hai (hashed password ke sath).

```js
let token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
```
- **JWT token banaya jaata hai** — is token ke andar sirf user ki `id` payload ki tarah hoti hai, jise `JWT_SECRET` (ek secret key jo `.env` mein hoti hai) se sign kiya jaata hai. Ye token 1 din (`1d`) ke baad expire ho jaayega.

```js
res.cookie("id_card", token, { httpOnly: true });
```
- Token ko response ke sath **cookie** ke form mein bhej diya jaata hai (isse aage detail mein samjhaya gaya hai).

```js
return res.status(201).json({ message: "User created successfully", token });
```
- `201 Created` status ke sath success response client ko wapas bhej diya jaata hai.

### Step 5 — Model Layer (`src/models/user.model.js`)

```js
let userSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true, trim: true },
}, { timestamps: true });

let UserModel = mongoose.model("user", userSchema);
```

- Ye schema define karta hai ki `users` collection mein document ka structure kya hoga.
- `unique: true` DB level par duplicate email rokta hai (MongoDB index ke through).
- `timestamps: true` automatically `createdAt` aur `updatedAt` fields add kar deta hai.
- `mongoose.model("user", userSchema)` se `UserModel` banta hai jo controller mein `.findOne()`, `.create()` jaise methods deta hai — yahi wo layer hai jo actual MongoDB se baat karta hai.

### Full Flow — Ek Nazar Mein

```
Client (Postman)
   │  POST /api/register  { name, email, password }
   ▼
server.js  (server listen kar raha hai)
   ▼
app.js
   ├─ express.json()  → req.body parse hota hai
   └─ /api routes     → auth.routes.js ko forward
   ▼
auth.routes.js  → matches POST /register
   ▼
auth.controller.js (registerController)
   ├─ validation (name/email/password required)
   ├─ UserModel.findOne()   → database.js ke through MongoDB check
   ├─ bcrypt.hash()         → password secure
   ├─ UserModel.create()    → MongoDB mein naya user save
   ├─ jwt.sign()            → token generate
   ├─ res.cookie()          → token cookie mein set
   ▼
Response → Client (201 Created + token)
```

---

## 4. Token Behind the Scenes — Kaise Kaam Karta Hai

### Token banta kaise hai?

```js
jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "1d" })
```

JWT teen parts se milkar bana hota hai (`xxxxx.yyyyy.zzzzz`):

1. **Header** — algorithm info (jaise `HS256`).
2. **Payload** — data jo tumne diya (`{ id: newUser._id }`) — ye base64 encoded hota hai, **encrypted nahi** (isliye ismein sensitive data kabhi mat daalo, jaise password).
3. **Signature** — Header + Payload ko `JWT_SECRET` se sign kiya jaata hai. Ye signature guarantee karta hai ki token ke andar ka data kisi ne tamper (change) nahi kiya — kyunki secret key sirf server ke paas hai.

### Verification kaise hoti hai (login ke baad har protected request par)?

Jab client future requests bhejta hai:
1. Server ko token milta hai (cookie se).
2. `jwt.verify(token, JWT_SECRET)` call hota hai.
3. Agar signature match karti hai → token valid hai, payload se `id` nikal kar server ko pata chal jaata hai ye request kis user ki hai — **bina dobara password maange, bina baar baar DB session check kiye**.
4. Agar koi token tamper kare (data change kare), signature match nahi karegi → request reject ho jaayegi.

Yehi JWT ka fayda hai: **stateless authentication** — server ko sessions store karne ki zaroorat nahi padti, sab kuch token ke andar hi verify ho jaata hai.

---

## 5. Token ko Cookie ke Andar Kyun Bhejte Hain?

```js
res.cookie("id_card", token, { httpOnly: true });
```

### Options kya hain?

- **Response body mein bhejna**: Token `res.json({ token })` se bhi bheja gaya hai — is case mein frontend ko manually `localStorage` ya kahin store karna padta, aur har request ke sath manually header mein attach karna padta (`Authorization: Bearer <token>`).
- **Cookie mein bhejna**: Browser cookie ko automatically apne aap store kar leta hai, aur **har request ke sath automatically wapas server ko bhej deta hai** — bina frontend ko manually kuch karne ki zaroorat.

### `httpOnly: true` ka matlab kya hai — ye sabse important part hai

- `httpOnly: true` ka matlab hai ye cookie **JavaScript se access nahi ho sakti** (`document.cookie` se read nahi hogi).
- Isse **XSS (Cross-Site Scripting) attacks** se protection milta hai — agar koi malicious script bhi website par inject ho jaaye, wo token ko steal nahi kar sakta, kyunki cookie JS ki reach se bahar hai.
- Agar token ko `localStorage` mein rakha jaata (jo JS-accessible hota hai), to XSS attack se token easily churaya ja sakta tha.

### Cookie ke aur common security options (recommended, is project mein add kiye ja sakte hain)

| Option | Kaam |
|---|---|
| `httpOnly: true` | JS se cookie access block karta hai (XSS se bachaav) |
| `secure: true` | Cookie sirf HTTPS connection par bhejta hai |
| `sameSite: "strict"/"lax"` | CSRF attacks se bachaata hai — cookie sirf same-site requests ke sath jaati hai |
| `maxAge` | Cookie ki expiry time set karta hai (token ki expiry se match karke) |

### Summary — Cookie mein token bhejne ka reason

1. Automatic delivery — frontend ko manually manage nahi karna padta.
2. `httpOnly` ki wajah se JavaScript-based attacks (XSS) se token secure rehta hai.
3. Server easily `req.cookies` se token nikal kar verify kar sakta hai, bina extra frontend logic ke.

---

## 6. Abhi Tak Kya Complete Hai

- [x] MongoDB connection (`config/database.js`)
- [x] User schema/model (`models/user.model.js`)
- [x] Register API — validation, duplicate check, password hashing, user creation, JWT token, cookie set (`controller/auth.controller.js`)
- [x] Route wiring (`routes/auth.routes.js`, `app.js`)
- [ ] Login API (`loginController` abhi empty hai — implement karna baaki hai)
- [ ] Auth middleware (protected routes ke liye token verify karne wala middleware)

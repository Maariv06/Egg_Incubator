# 🐣 Egg Incubator Selling Platform

A full-stack web application for **buying and managing egg incubators**, designed for farmers, businesses, and individuals. The platform allows users to browse products, place orders, and track purchases, while admins have powerful tools to manage the entire system.

---

## 🚀 Features

### 👤 User Features

* 🛍️ Browse available egg incubators
* 🔍 View product details
* 🛒 Add products to cart
* 📦 Place orders
* 📄 View order status and history

---

### 🧑‍💼 Admin Features

* ➕ Add, update, and delete products
* 📦 Manage customer orders
* 👥 View and manage users
* 💰 Billing system
* 📑 Generate quotation PDFs
* 📊 Dashboard for overall management

---

## 🛠️ Tech Stack

### Frontend

* React.js
* CSS

### Backend

* Node.js
* Express.js

### Database

* MongoDB

---

## 📂 Project Structure

```id="egg1"
project-root/
│── frontend/      # React frontend
│── backend/       # Node.js backend
│── .gitignore
│── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```id="egg2"
git clone https://github.com/YOUR-USERNAME/PROJECT-NAME.git
cd PROJECT-NAME
```

---

### 2. Install dependencies

#### Backend

```id="egg3"
cd backend
npm install
```

#### Frontend

```id="egg4"
cd ../frontend
npm install
```

---

### 3. Environment Variables

Create a `.env` file inside `backend/`:

```id="egg5"
MONGO_URI=your_database_url
JWT_SECRET=your_secret_key
```

---

### 4. Run the application

#### Start Backend

```id="egg6"
cd backend
npm start
```

#### Start Frontend

```id="egg7"
cd frontend
npm start
```

---

## 📄 PDF Generation

The admin can generate **quotation and billing PDFs** for orders, making the platform suitable for real business use.

---

## 📸 Screenshots


---

## 🔐 Security Note

Sensitive data such as API keys and secrets are stored in environment variables and are not included in the repository.

---

## 👨‍💻 Author

**Mariappan**

---

## ⭐ Contribution

Feel free to fork this project and contribute!

---

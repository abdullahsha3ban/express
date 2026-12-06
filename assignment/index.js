import express from "express";
import fs from "node:fs/promises";

const PORT = 3000;
const FILE = "./users.json";

try {
  await fs.access(FILE);
} catch {
  await fs.writeFile(FILE, "[]");
}

const readUsers = async () => JSON.parse(await fs.readFile(FILE, "utf-8"));
const writeUsers = (users) => fs.writeFile(FILE, JSON.stringify(users, null, 2));

const sameEmail = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const addUser = async (req, res) => {
  const { name, age, email } = req.body ?? {};

  if (!name || age === undefined || !email) {
    return res
      .status(400)
      .json({ message: "name, age and email are required." });
  }

  const users = await readUsers();

  if (users.some((u) => sameEmail(u.email, email))) {
    return res.status(409).json({ message: "Email already exists." });
  }

  const id = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
  users.push({ id, name, age, email });
  await writeUsers(users);

  res.status(201).json({ message: "User added successfully." });
};

const updateUser = async (req, res) => {
  const id = Number(req.params.id);
  const { name, age, email } = req.body ?? {};
  const users = await readUsers();
  const user = users.find((u) => u.id === id);

  if (!user) return res.status(404).json({ message: "User ID not found." });

  const updates = { name, age, email };
  const updatedFields = Object.keys(updates).filter(
    (key) => updates[key] !== undefined
  );

  if (updatedFields.length === 0) {
    return res
      .status(400)
      .json({ message: "Provide at least one of: name, age, email." });
  }

  if (
    email !== undefined &&
    users.some((u) => sameEmail(u.email, email) && u.id !== id)
  ) {
    return res.status(409).json({ message: "Email already exists." });
  }

  updatedFields.forEach((key) => (user[key] = updates[key]));
  await writeUsers(users);

  res.json({
    message: `User ${updatedFields.join(" and ")} updated successfully.`,
  });
};

const deleteUser = async (req, res) => {
  const id = Number(req.params.id ?? req.body?.id);
  const users = await readUsers();
  const index = users.findIndex((u) => u.id === id);

  if (index === -1) return res.status(404).json({ message: "User ID not found." });

  users.splice(index, 1);
  await writeUsers(users);
  res.json({ message: "User deleted successfully." });
};

const getUserByName = async (req, res) => {
  const name = String(req.query.name ?? "").toLowerCase();
  const user = (await readUsers()).find((u) => u.name.toLowerCase() === name);

  if (!user) return res.status(404).json({ message: "User name not found." });
  res.json(user);
};

const getAllUsers = async (req, res) => res.json(await readUsers());

const filterUsers = async (req, res) => {
  const minAge = Number(req.query.minAge);

  if (req.query.minAge === undefined || Number.isNaN(minAge)) {
    return res.status(400).json({ message: "minAge must be a number." });
  }

  const users = (await readUsers()).filter((u) => u.age >= minAge);

  if (users.length === 0) return res.status(404).json({ message: "no user found" });
  res.json(users);
};


const getUserById = async (req, res) => {
  const id = Number(req.params.id);
  const user = (await readUsers()).find((u) => u.id === id);

  if (!user) return res.status(404).json({ message: "User not found." });
  res.json(user);
};

const app = express();
app.use(express.json());

app.post("/user", wrap(addUser));
app.get("/user", wrap(getAllUsers));

app.get("/user/getByName", wrap(getUserByName));
app.get("/user/filter", wrap(filterUsers));
app.get("/user/:id", wrap(getUserById));
app.patch("/user/:id", wrap(updateUser));
app.delete(["/user", "/user/:id"], wrap(deleteUser));


app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  res.status(500).json({ message: err.message });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
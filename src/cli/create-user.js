import chalk from "chalk";
import dotenv from "dotenv";
dotenv.config();
import inquirer from "inquirer";
import { MongoClient } from "mongodb";
import bcrypt from "bcrypt";

const log = console.log;

// const MONGO_URI = "mongodb://127.0.0.1:27017";
const MONGO_URI =
  "mongodb+srv://sujitsingh08rdm_db_user:VyviGNwEIGzrc8i5@cluster0.md9rk9b.mongodb.net";
const client = new MongoClient(MONGO_URI);

const connectDB = async () => {
  try {
    await client.connect();
    log(chalk.green("MongoDB connected"));
    const db = client.db(process.env.DB_NAME);
    return db;
  } catch (error) {
    log(chalk.red("MongoDB connection failed:", error));
    process.exit(1);
  }
};

const requiredValidation = (input, name) => {
  if (input.length > 0) {
    return true;
  } else {
    return `${name} is required`;
  }
};

const emailValidation = (input) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValidEmail = regex.test(input);
  if (isValidEmail) {
    return true;
  } else {
    return log(chalk.red("Enter email in a valid format"));
  }
};

const passwordValidaton = (input) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  const isValidPassword = regex.test(input);
  if (isValidPassword) {
    return true;
  } else {
    return log(
      chalk.red(
        "Password must contain at least 8 characters, one lowercase letter, one uppercase letter, and one number.",
      ),
    );
  }
};

const inputOptions = [
  {
    type: "input",
    name: "name",
    message: "Enter your name",
    validate: (input) => {
      return requiredValidation(input, "name");
    },
  },
  {
    type: "input",
    name: "email",
    message: "Enter your email",
    validate: (input) => {
      return (requiredValidation(input, "email"), emailValidation(input));
    },
  },
  {
    type: "input",
    name: "password",
    message: "Enter your password",
    validate: (input) => {
      return (requiredValidation(input, "password"), passwordValidaton(input));
    },
  },
];

const createRole = async (role, usersCollection) => {
  log(chalk.green(role));
  const input = await inquirer.prompt(inputOptions);

  input.role = role;
  input.createdAt = new Date();
  input.updatedAt = new Date();
  input.__v = 0;
  input.refreshToken = null;
  input.refreshTokenExpiresAt = null;
  input.password = await bcrypt.hash(input.password, 12);

  await usersCollection.insertOne(input);
  log(chalk.green(`${role} has been created`));
  process.exit();
};

const startApp = async () => {
  const db = await connectDB();
  // Access users collection
  const usersCollection = db.collection("auths");
  log(chalk.green("Ready to use users collection"));
  await adminSigner(usersCollection);
};

const adminSigner = async (usersCollection) => {
  log(chalk.bgBlueBright("⚡Welcome to Admin Signer CLI⚡"));

  const promptOption = [
    {
      name: "role",
      type: "select",
      message: "Use up and down key to choose role : ",
      choices: [chalk.green("User"), chalk.blue("Admin"), chalk.red("Exit")],
    },
  ];
  const { role } = await inquirer.prompt(promptOption);

  if (role.includes("Exit")) {
    log(chalk.red("Exiting app"));
    process.exit(1);
  }

  if (role.includes("User")) {
    return createRole("user", usersCollection);
  }

  if (role.includes("Admin")) {
    return createRole("admin", usersCollection);
  }
};

startApp();

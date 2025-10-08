import cors from "cors";
import express, { Application, Request, Response } from "express";
import { nanoid } from "nanoid";
import fs from "node:fs";

const app: Application = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  // anything u want
  res.send("Hello World!");
});

type Task = {
  id: string;
  name: string;
  completed: boolean;
};

function getTasks() {
  const data = fs.readFileSync("data.txt", "utf8");
  const tasks = JSON.parse(data);
  return tasks;
}

const tasks = getTasks();

function writeTasks(tasks: Task[]) {
  fs.writeFile("data.txt", JSON.stringify(tasks), (err) => {
    if (err) {
      console.error(err);
    }
  });
}

app.get("/tasks", (req: Request, res: Response) => {
  fs.readFile("data.txt", "utf8", (err, data) => {
    const tasks = getTasks();
    res.send(tasks);
  });
});

app.post("/tasks", (req: Request, res: Response) => {
  const id = nanoid();
  const { name } = req.body;

  if (!name) {
    res.status(400).send({ message: "name is required" });
    return;
  }

  const tasks = getTasks();
  tasks.unshift({ name, id, completed: false });
  writeTasks(tasks);
  res.status(201).send({ id });
});

app.delete("/tasks/:id", (req: Request, res: Response) => {
  const id = req.params.id;
  const tasks = getTasks();
  const newTasks = tasks.filter((task: Task) => task.id !== id);
  writeTasks(newTasks);
  res.sendStatus(204);
  // 204 no content
});

app.put("/tasks/:id", (req: Request, res: Response) => {
  const id = req.params.id;
  const { name, completed } = req.body;
  const tasks = getTasks();
  const index = tasks.findIndex((task: Task) => task.id === id);
  if (name !== undefined) {
    tasks[index].name = name;
  }
  if (completed !== undefined) {
    tasks[index].completed = completed;
  }
  res.sendStatus(204);
  writeTasks(tasks);
});

app.patch("/tasks/:id/check", (req: Request, res: Response) => {
  const id = req.params.id;
  const tasks = getTasks();
  const index = tasks.findIndex((task: Task) => task.id === id);
  tasks[index].isCompleted = !tasks[index].isCompleted;
  writeTasks(tasks);
  res.sendStatus(204);
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

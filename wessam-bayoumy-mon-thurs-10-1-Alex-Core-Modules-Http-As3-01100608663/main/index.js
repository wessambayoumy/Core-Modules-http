const fs = require("node:fs");
const path = require("node:path");

//  PART 1

////////////////1//////////////////

function readFileContent(mainFilePath) {
  const cReadStream = fs.createReadStream(path.resolve(mainFilePath), {
    encoding: "utf8",
  });

  cReadStream.on("data", (chunk) => {
    console.log("File Content:", chunk);
  });
}

//readFileContent("./txt/test.txt");

////////////////2//////////////////

function copyTextStream() {
  const readStream = fs.createReadStream(path.resolve("./txt/test.txt"), {
    encoding: "utf8",
  });
  const writeStream = fs.createWriteStream(
    path.resolve("./txt/copy_test.txt"),
    {
      encoding: "utf8",
    }
  );
  readStream.pipe(writeStream);
}
//copyTextStream();

////////////////3//////////////////

function compressWritenewFile() {
  const zlib = require("node:zlib");
  const readStream = fs.createReadStream(path.resolve("./txt/test.txt"));
  const writeStream = fs.createWriteStream(path.resolve("./txt/test.txt.gz"));
  const gzip = zlib.createGzip();
  readStream.pipe(gzip).pipe(writeStream);
}
//compressWritenewFile();

//  PART 2

const http = require("node:http");
let PORT = 3000;
const mainFilePath = path.resolve("./main.json");
const server = http.createServer((req, res) => {
  let cRStream = fs.createReadStream(mainFilePath, {
    encoding: "utf-8",
  });
  if (req.url == "/addUser" && req.method == "POST") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      const { id, name, email, password, age } = JSON.parse(body);
      const fileData = fs.readFileSync(mainFilePath, "utf8");
      const users = JSON.parse(fileData);

      if (users.some((user) => user.email === email)) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(
          JSON.stringify({ message: "User with this email already exists" })
        );
      } else {
        users.push({ id, name, email, password, age });
        fs.writeFileSync(mainFilePath, JSON.stringify(users));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "User added successfully" }));
      }
    });
  } else if (req.url.startsWith("/updateUser/") && req.method == "PATCH") {
    const id = req.url.split("/")[2];
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      const { email, name, password, age } = JSON.parse(body);
      const fileData = fs.readFileSync(mainFilePath, "utf8");
      const users = JSON.parse(fileData);
      const user = users.find((user) => {
        if (user.id == id) {
          if (email) user.email = email;
          if (name) user.name = name;
          if (password) user.password = password;
          if (age) user.age = age;
        }
        return user;
      });

      if (!user) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "User not found" }));
      }

      fs.writeFileSync(mainFilePath, JSON.stringify(users));
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User updated successfully", user }));
    });
  } else if (req.url.startsWith("/deleteUser/") && req.method == "DELETE") {
    const id = req.url.split("/")[2];
    const fileData = fs.readFileSync(mainFilePath, "utf8");
    const users = JSON.parse(fileData);
    const userIndex = users.findIndex((user) => user.id == id);
    if (userIndex === -1) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ message: "User not found" }));
    }
    users.splice(userIndex, 1);
    fs.writeFileSync(mainFilePath, JSON.stringify(users));
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "User deleted successfully" }));
  } else if (req.url == "/getUsers" && req.method == "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    cRStream.on("data", (chunk) => {
      res.write(chunk);
    });
    cRStream.on("end", () => {
      return res.end();
    });
  } else if (req.url.startsWith("/getOneUser") && req.method == "GET") {
    const id = req.url.split("/")[2];
    const fileData = fs.readFileSync(mainFilePath, "utf8");
    const users = JSON.parse(fileData);
    const user = users.find((user) => user.id == id);
    if (!user) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ message: "User not found" }));
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(user));
  }
});

server.listen(PORT | 3000, () => console.log(`Port running:${PORT} `));

///  PART 3
/*
////////////////////1////////////////////

Event Loop :

The Event Loop  allows it to perform non-blocking, asynchronous operations using a single thread and continuously
checks the call stack and processes callbacks from different queues when the stack is empty.

////////////////////2////////////////////

Libuv:

Multi-platform support library used to handle asynchronous I/O operations,
providing the event loop and thread pool for executing non-blocking tasks.

////////////////////3////////////////////

Node.js handles asynchronous operations by:

Sending async tasks to Libuv

Executing heavy or blocking tasks in the thread pool

Registering callbacks

Placing completed callbacks in the event queue

The event loop pushes them to the call stack when it is empty

This allows Node.js to stay responsive.

////////////////////4////////////////////

Call Stack:	Executes synchronous JavaScript code
Event Queue:	Stores completed async callbacks
Event Loop:	Moves callbacks from the queue to the call stack

////////////////////5////////////////////

The thread pool is a set of background threads managed by Libuv to handle:

File system operations,Cryptography,DNS lookups,...

set UV_THREADPOOL_SIZE=8 (changes default size (4) to 8)

////////////////////6////////////////////

Blocking code: Stops execution until it finishes

Non-blocking code: Runs asynchronously and does not stop the event loop

*/

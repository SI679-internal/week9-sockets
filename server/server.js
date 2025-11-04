
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const port = 51679;

const app = express();
const server = http.createServer(app);
app.use(cors());

const io = new Server(server, {
  cors: {
    origin: "*", // for development only!
    methods: ["GET", "POST"]
  }
});
io.on('connection', (socket) => {
  console.log('A user connected');
  socket.on('disconnect', () => console.log('User disconnected'));
});

io.on('connection', (socket) => {

 socket.on('chatMessage', (msg, roomName) => {
    console.log(msg, roomName);
    if (roomName) {
      socket.to(roomName).emit('chatMessage', msg, socket.data.username, roomName);
      socket.emit('chatMessage', msg, socket.data.username, roomName);
    } else {
      socket.broadcast.emit('chatMessage', msg, socket.data.username);
      socket.emit('chatMessage', msg, socket.data.username);
    }
  });

  socket.on('joinChat', (user) => {
    const {username} = user;
    socket.data.username = username;
    console.log(`${username} joined the chat`);
    socket.broadcast.emit('userJoined', socket.data.username);
  });

  socket.on('joinRoom', (roomName) => {
    socket.join(roomName);
    console.log(`${socket.data.username} joined room ${roomName}`);
    socket.to(roomName).emit('userJoinedRoom', socket.data.username, roomName);
  });
})

server.listen(port, () => console.log(`Server running on port ${port}`));
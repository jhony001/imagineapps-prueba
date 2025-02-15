import { Server } from 'socket.io';


export const io = new Server();

io.on('connection', (socket) => {
    console.log('user connected');
    socket.on('user-online', ({userId}) => {
        console.log(userId);
        socket.join(userId);
    });

    socket.on('user-offline', ({userId}) => {
        console.log(userId);
        socket.leave(userId);
    });
});
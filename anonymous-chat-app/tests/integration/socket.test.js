const io = require('socket.io-client');
const http = require('http');
const socketIO = require('socket.io');

describe('Socket Integration Tests', () => {
    let server, ioServer, clientSocket;

    beforeAll((done) => {
        server = http.createServer();
        ioServer = socketIO(server);
        
        server.listen(3001, () => {
            done();
        });
    });

    afterAll(() => {
        ioServer.close();
        server.close();
    });

    beforeEach((done) => {
        // Setup client connection
        clientSocket = io('http://localhost:3001');
        clientSocket.on('connect', done);
    });

    afterEach(() => {
        if (clientSocket.connected) {
            clientSocket.disconnect();
        }
    });

    describe('Connection', () => {
        it('should connect successfully', () => {
            expect(clientSocket.connected).toBe(true);
        });
    });

    describe('Group Events', () => {
        it('should join a group', (done) => {
            clientSocket.emit('joinGroup', 'Test Group');
            
            clientSocket.on('groupJoined', (data) => {
                expect(data.groupName).toBe('Test Group');
                done();
            });
        });
    });
});
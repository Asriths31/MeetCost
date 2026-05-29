"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const mongodb_memory_server_1 = require("mongodb-memory-server");
const meetingRoutes_1 = __importDefault(require("./routes/meetingRoutes"));
const errorHandler_1 = require("./middleware/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/api/meetings', meetingRoutes_1.default);
// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        database: mongoose_1.default.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});
// Error handling middleware
app.use(errorHandler_1.errorHandler);
let mongoServer = null;
async function startServer() {
    let mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        console.log('[Database]: No MONGODB_URI detected. Initializing in-memory MongoDB Server...');
        try {
            mongoServer = await mongodb_memory_server_1.MongoMemoryServer.create();
            mongoUri = mongoServer.getUri();
            console.log(`[Database]: In-memory MongoDB Server available at: ${mongoUri}`);
        }
        catch (err) {
            console.error('[Database]: Failed to create in-memory MongoDB Server', err);
            process.exit(1);
        }
    }
    try {
        await mongoose_1.default.connect(mongoUri);
        console.log('[Database]: Connected to MongoDB successfully.');
    }
    catch (err) {
        console.error('[Database]: Failed to connect to MongoDB', err);
        process.exit(1);
    }
    app.listen(PORT, () => {
        console.log(`[Server]: Running on port ${PORT}`);
    });
}
startServer();
// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('[Server]: SIGTERM received. Shutting down gracefully...');
    await mongoose_1.default.disconnect();
    if (mongoServer) {
        await mongoServer.stop();
    }
    process.exit(0);
});

"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jwt = __importStar(require("jsonwebtoken"));
const fs = __importStar(require("fs"));
const axios_1 = __importDefault(require("axios"));
const qs_1 = __importDefault(require("qs"));
const dotenv = __importStar(require("dotenv"));
dotenv.config();
// --- Please replace these values with your own ---
const privateKeyPath = './private_key.pem'; // Replace with the actual path to your private key file
const channelId = '2007899800'; // Replace with your Channel ID
const keyId = '136db8ff-5a1a-4278-89bf-18bb9c8086b4'; // Replace with your Key ID (kid)
// -----------------------------------------------------
function generateAndPostJwt() {
    return __awaiter(this, void 0, void 0, function* () {
        var _a, _b;
        // Read the private key from the file
        const privateKey = fs.readFileSync(privateKeyPath, 'utf8');
        // Set the JWT payload
        const payload = {
            iss: channelId,
            sub: channelId,
            aud: 'https://api.line.me/',
            exp: Math.floor(new Date().getTime() / 1000) + 60 * 30, // 30 minutes expiration
            token_exp: 60 * 60 * 24 * 30, // 30 days expiration for the access token
        };
        // Set the JWT header
        const header = {
            alg: 'RS256',
            typ: 'JWT',
            kid: keyId,
        };
        // Sign the JWT
        const token = jwt.sign(payload, privateKey, { header });
        // console.log('Generated JWT:');
        // console.log(token);
        // Post the JWT to the LINE API
        const data = {
            grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer',
            client_assertion: token,
        };
        const options = {
            method: 'POST',
            headers: { 'content-type': 'application/x-www-form-urlencoded' },
            data: qs_1.default.stringify(data),
            url: 'https://api.line.me/oauth2/v2.1/token',
        };
        try {
            const response = yield (0, axios_1.default)(options);
            console.log('\nAccess Token Response:');
            console.log(response.data);
        }
        catch (error) {
            console.error('\nError getting access token:');
            if (axios_1.default.isAxiosError(error)) {
                console.error((_b = (_a = error.response) === null || _a === void 0 ? void 0 : _a.data) !== null && _b !== void 0 ? _b : error.message);
            }
            else {
                console.error(error);
            }
        }
    });
}
generateAndPostJwt();

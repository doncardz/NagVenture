package src.server;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import src.db.DatabaseManager;

public class ApiServer {

    private static final int PORT = 8080;

    public static void main(String[] args) throws IOException {
        // 1. Ihanda ang SQLite tables & OOP sample places bago mag-start ang server
        DatabaseManager.initTables();
        DatabaseManager.seedPlacesIfEmpty();

        // 2. Gumawa ng Pure Java HTTP Server sa port 8080
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // Route 1: Health check (para ma-test agad sa browser)
        server.createContext("/api/health", exchange -> {
            addCorsHeaders(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            sendJson(exchange, 200, "{\"status\":\"ok\",\"server\":\"NagVenture Pure Java\",\"db\":\"nagventure.db\"}");
        });

        // Route 2: Itineraries CRUD (GET, POST, DELETE)
        server.createContext("/api/itineraries", exchange -> {
            addCorsHeaders(exchange);
            String method = exchange.getRequestMethod();
            String path = exchange.getRequestURI().getPath();

            // Preflight check mula sa browser (CORS)
            if ("OPTIONS".equals(method)) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("GET".equals(method)) {
                String json = DatabaseManager.getAllItinerariesJson();
                sendJson(exchange, 200, json);
                return;
            }

            if ("POST".equals(method)) {
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                String tripName = extractString(body, "tripName", "Nagcarlan Trip");
                String origin = extractString(body, "originInput", "San Pablo City");
                int days = extractInt(body, "days", 1);
                String selectedIds = extractArray(body, "selectedIds", "[]");

                int newId = DatabaseManager.saveItinerary(tripName, origin, days, selectedIds);
                String safeName = tripName.replace("\"", "\\\"");
                String safeOrigin = origin.replace("\"", "\\\"");
                String savedJson = String.format(
                    "{\"id\":%d,\"tripName\":\"%s\",\"originInput\":\"%s\",\"days\":%d,\"selectedIds\":%s}",
                    newId, safeName, safeOrigin, days, selectedIds
                );
                System.out.println("POST /api/itineraries -> Saved ID " + newId + " (" + tripName + ")");
                sendJson(exchange, 201, savedJson);
                return;
            }

            if ("DELETE".equals(method)) {
                // Kinukuha yung ID sa dulo ng URL, hal. /api/itineraries/3 -> 3
                String[] parts = path.split("/");
                int id = Integer.parseInt(parts[parts.length - 1]);
                boolean deleted = DatabaseManager.deleteItinerary(id);
                System.out.println("DELETE /api/itineraries/" + id + " -> " + deleted);
                sendJson(exchange, deleted ? 200 : 404, "{\"deleted\":" + deleted + "}");
                return;
            }

            sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
        });

        server.start();
        System.out.println("===================================================");
        System.out.println("NagVenture Java API running at http://localhost:" + PORT);
        System.out.println("Test Health:      http://localhost:" + PORT + "/api/health");
        System.out.println("Test Itineraries: http://localhost:" + PORT + "/api/itineraries");
        System.out.println("===================================================");
    }

    // --- Helper: Pinapayagan ang React frontend (:5501) na kumonekta sa Java (:8080) ---
    private static void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }

    // --- Helper: Nagpapadala ng JSON response sa browser ---
    private static void sendJson(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    // --- Simple JSON Parsers (No external JSON library needed!) ---
    private static String extractString(String json, String key, String fallback) {
        Matcher m = Pattern.compile("\"" + key + "\"\\s*:\\s*\"([^\"]*)\"").matcher(json);
        return m.find() ? m.group(1) : fallback;
    }

    private static int extractInt(String json, String key, int fallback) {
        Matcher m = Pattern.compile("\"" + key + "\"\\s*:\\s*(\\d+)").matcher(json);
        return m.find() ? Integer.parseInt(m.group(1)) : fallback;
    }

    private static String extractArray(String json, String key, String fallback) {
        Matcher m = Pattern.compile("\"" + key + "\"\\s*:\\s*(\\[[^\\]]*\\])").matcher(json);
        return m.find() ? m.group(1) : fallback;
    }
}
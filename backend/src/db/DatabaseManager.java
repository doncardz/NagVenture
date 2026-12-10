package src.db;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.List;
import src.model.*;

public class DatabaseManager {

    private static final String DB_URL = "jdbc:sqlite:nagventure.db";

    public static Connection connect() throws SQLException {
        return DriverManager.getConnection(DB_URL);
    }

    public static void initTables() {
        String createPlacesTable = """
            CREATE TABLE IF NOT EXISTS places (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                barangay TEXT NOT NULL,
                best_time TEXT,
                best_month TEXT,
                expectation TEXT
            );
        """;

        String createItinerariesTable = """
            CREATE TABLE IF NOT EXISTS itineraries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                trip_name TEXT NOT NULL,
                origin_input TEXT NOT NULL,
                days INTEGER DEFAULT 1,
                selected_ids TEXT NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            );
        """;

        try (Connection conn = connect();
            Statement stmt = conn.createStatement()) {
                stmt.execute(createPlacesTable);
                stmt.execute(createItinerariesTable);
                System.out.println("SUCCESS: Connected to SQLite & tables are ready!");
            } catch(SQLException e) {
                System.out.println("DB Error: " + e.getMessage());
            }
    }

    public static void seedPlacesIfEmpty() {
        String countSql = "SELECT COUNT(*) FROM places";
        String insertSql = "INSERT INTO places (name, category, barangay, best_time, best_month, expectation) VALUES (?, ?, ?, ?, ?, ?)";

        try (Connection conn = connect();
             Statement checkStmt = conn.createStatement();
             ResultSet rs = checkStmt.executeQuery(countSql)) {

            if (rs.next() && rs.getInt(1) > 0) return;

            List<Place> samplePlaces = List.of(
                new TouristSpot(1, "Nagcarlan Underground Cemetery", "Brgy. Bambang", "Free", "1845 Spanish-era underground crypt", "Bambang Heritage", "Katipunan secret meeting place"),
                new CoffeeShops(2, "Hidden Brew", "Brgy. Banago", "Free", "Quiet upland specialty coffee", "Banago Trail", "Spanish Latte"),
                new Restaurant(3, "Ralphjoy's", "Brgy. Bambang", "Free", "Family-friendly Filipino dishes", "Bambang Heritage", "Group Bilao Platters"),
                new Resort(4, "Nagcarlan Forest Resort (NFR)", "Brgy. Silangan Napapatid", "Free", "Cold mountain spring pools", "Silangan Springs", "Tiered Forest Pools")
            );

            try (PreparedStatement ps = conn.prepareStatement(insertSql)) {
                for (Place p : samplePlaces) {
                    ps.setString(1, p.getName());
                    ps.setString(2, p.getCategory());
                    ps.setString(3, p.getBarangay());
                    ps.setString(4, p.getCategory().equals("Coffee Shop") ? "3:00 PM - 12:00 AM" : "8:00 AM - 4:00 PM");
                    ps.setString(5, "Dec - May");
                    ps.setString(6, p.getExpectationHighlight());
                    ps.executeUpdate();
                }
            }
            System.out.println("Seeded " + samplePlaces.size() + " OOP places into SQLite!");
        } catch (SQLException e) {
            System.out.println("Seed Error: " + e.getMessage());
        }
    }

    
    public static int saveItinerary(String tripName, String originInput, int days, String selectedIdsJson) {
        String sql = "INSERT INTO itineraries (trip_name, origin_input, days, selected_ids) VALUES (?, ?, ?, ?)";
        try (Connection conn = connect();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            ps.setString(1, tripName);
            ps.setString(2, originInput);
            ps.setInt(3, days);
            ps.setString(4, selectedIdsJson);
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) return keys.getInt(1);
            }
        } catch (SQLException e) {
            System.out.println("Save Itinerary Error: " + e.getMessage());
        }
        return -1;
    }

    public static String getAllItinerariesJson() {
        String sql = "SELECT id, trip_name, origin_input, days, selected_ids FROM itineraries ORDER BY id DESC";
        StringBuilder json = new StringBuilder("[");

        try (Connection conn = connect();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            boolean first = true;
            while (rs.next()) {
                if (!first) json.append(",");
                first = false;
                String safeName = rs.getString("trip_name").replace("\"", "\\\"");
                String safeOrigin = rs.getString("origin_input").replace("\"", "\\\"");
                json.append(String.format(
                    "{\"id\":%d,\"tripName\":\"%s\",\"originInput\":\"%s\",\"days\":%d,\"selectedIds\":%s}",
                    rs.getInt("id"), safeName, safeOrigin, rs.getInt("days"), rs.getString("selected_ids")
                ));
            }
        } catch (SQLException e) {
            System.out.println("Read Itineraries Error: " + e.getMessage());
        }
        return json.append("]").toString();
    }

    public static boolean deleteItinerary(int id) {
        String sql = "DELETE FROM itineraries WHERE id = ?";
        try (Connection conn = connect();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.out.println("Delete Error: " + e.getMessage());
            return false;
        }
    }

    public static void main(String[] args) {
        initTables();
        seedPlacesIfEmpty();
        int testId = saveItinerary("Weekend Nagcarlan", "San Pablo City", 1, "[4,1,2]");
        System.out.println("Saved ID: " + testId);
        System.out.println("From SQLite: " + getAllItinerariesJson());
        deleteItinerary(testId);
    }
}
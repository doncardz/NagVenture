package src.model;

public class TouristSpot extends Place {
    
    private String historicalNote;

    public TouristSpot(int id, String name, String barangay, String fee, String expectation, String routeZone, String historicalNote) {
        super(id, name, barangay, fee, expectation, routeZone);
        this.historicalNote = historicalNote;
    }

    public String getHistoricalNote() {
        return historicalNote;
    }

    @Override 
    public String getCategory() {
        return "Tourist Spot";
    }

    @Override 
    public String getExpectationHighlight() {
        return "Heritage & Sightseeing: " + getExpectations() + " (Note: " + historicalNote + ")";
    }
}

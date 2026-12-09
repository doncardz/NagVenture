package src.model;

public abstract class Place {
    private int id;
    private String name;
    private String barangay;
    private String fee;
    private String expectations;
    private String routeZone;

    public Place(int id, String name, String barangay, String fee, String expectation, String routeZone) {
        this.id = id;
        this.name = name;
        this.barangay = barangay;
        this.fee = fee;
        this.expectations = expectation;
        this.routeZone = routeZone;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getBarangay() {
        return barangay;
    }

    public String getFee() {
        return fee;
    }

    public String getExpectations() {
        return expectations;
    }

    public String getRouteZone() {
        return routeZone;
    }

    public abstract String getCategory();
    public abstract String getExpectationHighlight();
}

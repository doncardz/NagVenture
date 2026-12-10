package src.model;

public class Resort extends Place {

    private String mainFeature;

    public Resort(int id, String name, String barangay, String fee, String expectation, String routeZone, String mainFeature) {
        super(id, name, barangay, fee, expectation, routeZone);
        this.mainFeature = mainFeature;
    }

    public String getMainFeature() {
        return mainFeature;
    }

    @Override
    public String getCategory() {
        return "Resort";
    }

    @Override
    public String getExpectationHighlight() {
        return "Main Feature: " + mainFeature + " — " + getExpectations();
    }
}
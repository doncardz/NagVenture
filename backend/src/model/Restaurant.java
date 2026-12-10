package src.model;

public class Restaurant extends Place {

    private String mustTryDish;

    public Restaurant(int id, String name, String barangay, String fee, String expectation, String routeZone, String mustTryDish) {
        super(id, name, barangay, fee, expectation, routeZone);
        this.mustTryDish = mustTryDish;
    }

    public String getMustTryDish() {
        return mustTryDish;
    }

    @Override
    public String getCategory() {
        return "Restaurant";
    }

    @Override
    public String getExpectationHighlight() {
        return "Must-Try Dish: " + mustTryDish + " — " + getExpectations();
    }
}
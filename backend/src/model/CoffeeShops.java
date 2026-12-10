package src.model;

public class CoffeeShops extends Place {

    private String signatureDrink;

    public CoffeeShops(int id, String name, String barangay, String fee, String expectation, String routeZone, String signatureDrink) {
        super(id, name, barangay, fee, expectation, routeZone);
        this.signatureDrink = signatureDrink;
    }

    public String getSignatureDrink() {
        return signatureDrink;
    }

    @Override
    public String getCategory() {
        return "Coffee Shop";
    }

    @Override 
    public String getExpectationHighlight() {
        return "Drinks and Pastries: " + getSignatureDrink() + "( Note: " + signatureDrink + ")";
    }
    
}

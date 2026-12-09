package src.model;

public class CoffeeShops extends Place {

    private String signatureDrink;

    public CoffeeShops(int id, String name, String barangay, String fee, String expectation, String routeZone) {
        super(id, name, barangay, fee, expectation, routeZone);
        this.signatureDrink = signatureDrink;
    }

    public String getSignatureDrink() {
        return signatureDrink;
    }

    @Override
    public String getCategory() {
        return "Coffee Shops";
    }

    @Override 
    public String getExpectationHighlight() {
        return "Drinks and Pastries: " + getSignatureDrink() + "( Note: " + signatureDrink + ")";
    }
    
}


import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { openConsultation } from "@/lib/funnel";

const ServicesCTA = () => {
  const navigate = useNavigate();
  return (
    <div className="text-center">
      <div className="bg-primary/10 rounded-xl p-6 sm:p-8 max-w-4xl mx-auto">
        <h3 className="text-xl sm:text-2xl font-display font-semibold mb-4 text-foreground">
          Ready to talk about your retirement goal?
        </h3>
        <p className="text-muted-foreground mb-6 text-base sm:text-lg px-2">
          Book a 5-minute intro call to talk about your retirement goal and your
          questions on mutual funds.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => openConsultation(navigate)}
            size="lg"
            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 sm:px-8"
          >
            Book a Compass call
          </Button>
          {/* <Button 
            variant="outline" 
            size="lg"
            className="w-full sm:w-auto border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold px-6 sm:px-8"
          >
            Download Service Guide
          </Button> */}
        </div>
      </div>
    </div>
  );
};

export default ServicesCTA;

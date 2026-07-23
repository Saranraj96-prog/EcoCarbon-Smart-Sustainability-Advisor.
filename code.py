class Person:

    def __init__(self):
        self.name = ""      # Store user name
        self.age = 0        # Store user age

    def get_details(self):
        self.name = input("Enter Your Name : ")
        self.age = int(input("Enter Your Age : "))


class EcoCarbon(Person):      # EcoCarbon inherits Person class

    def __init__(self):

        Person.__init__(self)      # Calls parent constructor

        self.__reports = []        # Store all assessment reports

        self.transport = {         # Carbon emission values for each transport
            1: ("Walking", 0),
            2: ("Cycle", 0),
            3: ("Bus", 0.09),
            4: ("Bike", 0.11),
            5: ("Car", 0.21)
        }

    def new_assessment(self):

        self.get_details()      # Get user details

        print("\n------ TRANSPORT ------")
        print("1. Walking")
        print("2. Cycle")
        print("3. Bus")
        print("4. Bike")
        print("5. Car")

        choice = int(input("Choose Transport : "))

        if choice not in self.transport:      # Check valid transport
            print("Invalid Transport")
            return

        mode = self.transport[choice][0]
        factor = self.transport[choice][1]

        distance = float(input("Distance Travelled (km) : "))
        electricity = float(input("Electricity Used (Units) : "))
        water = float(input("Water Used (Litres) : "))
        plastic = int(input("Plastic Bottles Used : "))
        flights = int(input("Flights This Month : "))

        recycle = input("Do You Recycle? (Yes/No) : ")

        transport_carbon = distance * factor      # Calculate transport emission
        electricity_carbon = electricity * 0.82   # Calculate electricity emission
        water_carbon = water * 0.002              # Calculate water emission
        plastic_carbon = plastic * 0.05           # Calculate plastic emission
        flight_carbon = flights * 90              # Calculate flight emission

        total = (                                 # Calculate total carbon footprint
            transport_carbon +
            electricity_carbon +
            water_carbon +
            plastic_carbon +
            flight_carbon
        )

        if total < 50:      # Decide Eco Score
            score = "Excellent"
            status = "Eco Friendly"

        elif total < 100:
            score = "Good"
            status = "Sustainable"

        elif total < 150:
            score = "Average"
            status = "Needs Improvement"

        else:
            score = "Poor"
            status = "High Carbon Impact"

        suggestions = []      # Store eco-friendly suggestions

        if mode == "Car":
            suggestions.append("Use public transport once or twice a week.")

        if electricity > 10:
            suggestions.append("Reduce electricity usage.")

        if water > 300:
            suggestions.append("Reduce water consumption.")

        if plastic > 5:
            suggestions.append("Use reusable bottles and bags.")

        if flights > 2:
            suggestions.append("Reduce unnecessary flights.")

        if recycle.lower() == "no":
            suggestions.append("Start recycling household waste.")

        if len(suggestions) == 0:
            suggestions.append("Excellent! Keep following eco-friendly habits.")

        report = {      # Store complete assessment
            "name": self.name,
            "age": self.age,
            "transport": mode,
            "carbon": round(total, 2),
            "score": score,
            "status": status,
            "suggestions": suggestions
        }

        self.__reports.append(report)      # Save report

        print("\n==============================")
        print(" ECO REPORT ")
        print("==============================")
        print("Name :", self.name)
        print("Age :", self.age)
        print("Transport :", mode)
        print("Carbon Footprint :", round(total, 2), "kg CO2")
        print("Eco Score :", score)
        print("Status :", status)
        print("Initials :", self.name[:3])      # Display first 3 letters

        print("\nSuggestions")

        for item in suggestions:      # Display every suggestion
            print("-", item)

    def view_reports(self):

        if len(self.__reports) == 0:
            print("No Reports Available")
            return

        print("\n=========== REPORTS ===========")

        for report in self.__reports:      # Display every assessment

            print("------------------------------")
            print("Name :", report["name"])
            print("Age :", report["age"])
            print("Transport :", report["transport"])
            print("Carbon :", report["carbon"], "kg CO2")
            print("Eco Score :", report["score"])
            print("Status :", report["status"])

    def statistics(self):

        if len(self.__reports) == 0:
            print("No Reports Available")
            return

        carbon = []      # Store carbon values

        for report in self.__reports:
            carbon.append(report["carbon"])

        print("\n======= ECO STATISTICS =======")
        print("Total Assessments :", len(self.__reports))
        print("Highest Carbon :", max(carbon))
        print("Lowest Carbon :", min(carbon))
        print("Average Carbon :", round(sum(carbon) / len(carbon), 2))
        print("Data Type :", type(carbon))

    def search_user(self):

        if len(self.__reports) == 0:
            print("No Reports Available")
            return

        search = input("Enter Name : ")

        found = False      # Check user exists

        for report in self.__reports:

            if report["name"].lower() == search.lower():

                print("\nUser Found")
                print("Name :", report["name"])
                print("Carbon :", report["carbon"])
                print("Eco Score :", report["score"])

                print("First 3 Letters :", report["name"][:3])      # Display first 3 letters
                print("Last 3 Letters :", report["name"][-3:])      # Display last 3 letters

                found = True

        if found == False:
            print("User Not Found")


eco = EcoCarbon()      # Create object

while True:      # Display menu continuously

    print("\n===================================")
    print(" EcoCarbon - Smart Sustainability Advisor")
    print("===================================")
    print("1. New Eco Assessment")
    print("2. View Reports")
    print("3. Search User")
    print("4. Statistics")
    print("5. Exit")

    choice = int(input("Enter Choice : "))

    if choice == 1:

        eco.new_assessment()

    elif choice == 2:

        eco.view_reports()

    elif choice == 3:

        eco.search_user()

    elif choice == 4:

        eco.statistics()

    elif choice == 5:

        print("Thank You for Using EcoCarbon")
        break

    else:

        print("Invalid Choice")
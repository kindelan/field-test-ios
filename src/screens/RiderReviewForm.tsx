import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from "react-native";
import PickerComponent from "../components/picker/PickerComponent";
import { DBService, UserSession } from "../services/dbService";
import { FieldTest, Bike } from "../types/types";
import { globalStyles, Colors } from "../theme/styles";

interface RiderReviewFormProps {
  session: UserSession;
  onNavigateBack: () => void;
}

type TabType = "personal" | "telemetry" | "motor" | "terrain";

export default function RiderReviewForm({ session, onNavigateBack }: RiderReviewFormProps) {
  const [currentTab, setCurrentTab] = useState<TabType>("personal");

  // Step 1: Personal
  const [riderName, setRiderName] = useState(session.role === "rider" ? "" : "Admin/Viewer Test");
  const [riderEmail, setRiderEmail] = useState(session.email);
  const [fieldTests, setFieldTests] = useState<FieldTest[]>([]);
  const [selectedFieldTest, setSelectedFieldTest] = useState("");

  // Step 2: Telemetry
  const [rideDate, setRideDate] = useState(new Date().toISOString().split("T")[0]);
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [selectedBike, setSelectedBike] = useState("");
  const [distanceKm, setDistanceKm] = useState("");
  const [elevationM, setElevationM] = useState("");
  const [initialBattery, setInitialBattery] = useState("");
  const [finalBattery, setFinalBattery] = useState("");
  const [resolvedMotorType, setResolvedMotorType] = useState("—");

  // Step 3: Motor Feel
  const [motorStartup, setMotorStartup] = useState("Smooth");
  const [motorStop, setMotorStop] = useState("Smooth");
  const [assistance, setAssistance] = useState("Smooth");
  const [powerFeeling, setPowerFeeling] = useState("");
  const [motorFeel, setMotorFeel] = useState("");
  const [motorError, setMotorError] = useState("No");
  const [errorDescription, setErrorDescription] = useState("");
  const [comments, setComments] = useState("");
  const [useApp, setUseApp] = useState("No");
  const [appExperience, setAppExperience] = useState("");

  // Step 4: Terrains & Auto
  const [testDynamicMode, setTestDynamicMode] = useState("No");
  const [autoModeExperience, setAutoModeExperience] = useState("");
  const [flatAssistance, setFlatAssistance] = useState("Appropriate assistance");
  const [flatPerception, setFlatPerception] = useState("");
  const [moderateAssistance, setModerateAssistance] = useState("Appropriate assistance");
  const [moderatePerception, setModeratePerception] = useState("");
  const [steepAssistance, setSteepAssistance] = useState("Appropriate assistance");
  const [steepPerception, setSteepPerception] = useState("");
  const [technicalAssistance, setTechnicalAssistance] = useState("Appropriate assistance");
  const [technicalPerception, setTechnicalPerception] = useState("");
  const [suggestedImprovements, setSuggestedImprovements] = useState("");

  // UI state
  const [loading, setLoading] = useState(false);
  const [loadingBikes, setLoadingBikes] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Load field tests on mount
  useEffect(() => {
    const loadFieldTests = async () => {
      try {
        const data = await DBService.getFieldTests();
        setFieldTests(data);
      } catch (err: any) {
        console.error("Error fetching field tests:", err);
        setErrorMessage("Database error loading field tests: " + (err.message || String(err)));
      }
    };
    loadFieldTests();
  }, []);

  // Load bikes when field test changes
  useEffect(() => {
    if (!selectedFieldTest) {
      setBikes([]);
      setSelectedBike("");
      return;
    }

    const loadBikes = async () => {
      setLoadingBikes(true);
      try {
        const data = await DBService.getBikesByFieldTest(selectedFieldTest);
        setBikes(data);
        if (data.length > 0) {
          setSelectedBike(data[0].bikecode);
        } else {
          setSelectedBike("");
        }
      } catch (err: any) {
        console.error("Error fetching bikes:", err);
        setErrorMessage("Database error loading bikes: " + (err.message || String(err)));
      } finally {
        setLoadingBikes(false);
      }
    };
    loadBikes();
  }, [selectedFieldTest]);

  // Resolve motor type when bike or date changes
  useEffect(() => {
    if (!selectedBike || !rideDate) {
      setResolvedMotorType("—");
      return;
    }

    const bikeObj = bikes.find((b) => b.bikecode === selectedBike);
    if (!bikeObj) return;

    const resolveMotor = async () => {
      try {
        const resolved = await DBService.resolveMotorType(
          bikeObj.id,
          bikeObj.bikecode,
          new Date(rideDate)
        );
        setResolvedMotorType(resolved || "Not configured");
      } catch (err: any) {
        console.error("Error resolving motor type:", err);
        setErrorMessage("Database error resolving motor type: " + (err.message || String(err)));
      }
    };
    resolveMotor();
  }, [selectedBike, rideDate, bikes]);

  const validateTab = (tab: TabType): boolean => {
    setErrorMessage(null);
    if (tab === "personal") {
      if (!riderName.trim()) {
        setErrorMessage("Full Name is required.");
        return false;
      }
      if (!selectedFieldTest) {
        setErrorMessage("Please select a Field Test.");
        return false;
      }
    } else if (tab === "telemetry") {
      if (!rideDate) {
        setErrorMessage("Ride Date is required.");
        return false;
      }
      if (!selectedBike) {
        setErrorMessage("Please select a Bike Code.");
        return false;
      }
      if (!distanceKm || isNaN(Number(distanceKm)) || Number(distanceKm) <= 0) {
        setErrorMessage("Distance must be a number greater than 0.");
        return false;
      }
      if (!elevationM || isNaN(Number(elevationM)) || Number(elevationM) < 0) {
        setErrorMessage("Elevation must be a non-negative number.");
        return false;
      }
      if (!initialBattery || isNaN(Number(initialBattery)) || Number(initialBattery) < 0 || Number(initialBattery) > 100) {
        setErrorMessage("Initial battery must be between 0% and 100%.");
        return false;
      }
      if (!finalBattery || isNaN(Number(finalBattery)) || Number(finalBattery) < 0 || Number(finalBattery) > 100) {
        setErrorMessage("Final battery must be between 0% and 100%.");
        return false;
      }
    } else if (tab === "motor") {
      if (!powerFeeling.trim()) {
        setErrorMessage("Power Feeling comment is required.");
        return false;
      }
      if (!motorFeel.trim()) {
        setErrorMessage("Motor Feel / Noise comment is required.");
        return false;
      }
      if (motorError === "Yes" && !errorDescription.trim()) {
        setErrorMessage("Error Description is required since you selected Motor Error.");
        return false;
      }
      if (useApp === "Yes" && !appExperience.trim()) {
        setErrorMessage("App Experience comment is required since you selected App Usage.");
        return false;
      }
      if (!comments.trim()) {
        setErrorMessage("General Comments is required.");
        return false;
      }
    } else if (tab === "terrain") {
      if (testDynamicMode === "Yes") {
        if (!autoModeExperience.trim()) {
          setErrorMessage("Experience with AUTO mode is required.");
          return false;
        }
        if (!flatPerception.trim()) {
          setErrorMessage("Flat Terrain perception is required.");
          return false;
        }
        if (!moderatePerception.trim()) {
          setErrorMessage("Moderate Terrain perception is required.");
          return false;
        }
        if (!steepPerception.trim()) {
          setErrorMessage("Steep Terrain perception is required.");
          return false;
        }
        if (!technicalPerception.trim()) {
          setErrorMessage("Technical Terrain perception is required.");
          return false;
        }
      }
    }
    return true;
  };

  const handleNext = () => {
    if (currentTab === "personal") {
      if (validateTab("personal")) setCurrentTab("telemetry");
    } else if (currentTab === "telemetry") {
      if (validateTab("telemetry")) setCurrentTab("motor");
    } else if (currentTab === "motor") {
      if (validateTab("motor")) setCurrentTab("terrain");
    }
  };

  const handleBack = () => {
    if (currentTab === "telemetry") setCurrentTab("personal");
    else if (currentTab === "motor") setCurrentTab("telemetry");
    else if (currentTab === "terrain") setCurrentTab("motor");
  };

  const handleSubmit = async () => {
    if (!validateTab("terrain")) return;

    setLoading(true);
    setErrorMessage(null);

    const dateParts = rideDate.split("-");
    if (dateParts.length !== 3) {
      setErrorMessage("Ride Date format must be YYYY-MM-DD.");
      setLoading(false);
      return;
    }
    const year = dateParts[0];
    const month = String(parseInt(dateParts[1], 10));
    const day = String(parseInt(dateParts[2], 10));

    const rideDateTxt = `${month}/${day}/${year}`;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const completionDateTxt = `${month}/${day}/${year} ${timeStr}:00`;

    const rideDto = {
      ride_date_txt: rideDateTxt,
      completion_date_txt: completionDateTxt,
      bike_code: selectedBike,
      distance_km: Number(distanceKm),
      elevation_m: Number(elevationM),
    };

    const feedbackDto = {
      rider_name: riderName.trim(),
      rider_email: riderEmail.trim() || null,
      initial_battery: Number(initialBattery),
      final_battery: Number(finalBattery),
      motor_startup: motorStartup,
      motor_stop: motorStop,
      assistance: assistance,
      power_feeling: powerFeeling.trim(),
      motor_feel: motorFeel.trim(),
      motor_error: motorError,
      error_description: motorError === "Yes" ? errorDescription.trim() : null,
      comments: comments.trim(),
      use_app: useApp,
      app_experience: useApp === "Yes" ? appExperience.trim() : null,
      test_dynamic_mode: testDynamicMode,
      auto_mode_experience: testDynamicMode === "Yes" ? autoModeExperience.trim() : null,
      flat_terrain_assistance: testDynamicMode === "Yes" ? flatAssistance : null,
      flat_terrain_perception: testDynamicMode === "Yes" ? flatPerception.trim() : null,
      moderate_terrain_assistance: testDynamicMode === "Yes" ? moderateAssistance : null,
      moderate_terrain_perception: testDynamicMode === "Yes" ? moderatePerception.trim() : null,
      steep_terrain_assistance: testDynamicMode === "Yes" ? steepAssistance : null,
      steep_terrain_perception: testDynamicMode === "Yes" ? steepPerception.trim() : null,
      technical_terrain_assistance: testDynamicMode === "Yes" ? technicalAssistance : null,
      technical_terrain_perception: testDynamicMode === "Yes" ? technicalPerception.trim() : null,
      suggested_improvements: suggestedImprovements.trim() || null,
    };

    try {
      await DBService.saveRideWithFeedback(rideDto, feedbackDto);
      setSuccess(true);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to submit review.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <ScrollView contentContainerStyle={localStyles.successContainer}>
        <View style={globalStyles.card}>
          <Text style={localStyles.successIcon}>🎉</Text>
          <Text style={globalStyles.title}>Review Submitted!</Text>
          <Text style={globalStyles.subtitle}>
            Your ride log and feedback have been successfully saved to the database. Thank you!
          </Text>
          <TouchableOpacity
            style={[globalStyles.button, globalStyles.buttonPrimary]}
            onPress={onNavigateBack}
          >
            <Text style={globalStyles.buttonText}>Return to Dashboard</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={globalStyles.scrollContainer}>
      {/* Wizard Step Indicator */}
      <View style={localStyles.stepIndicatorContainer}>
        <TouchableOpacity
          style={[localStyles.stepTab, currentTab === "personal" && localStyles.stepTabActive]}
          onPress={() => validateTab(currentTab) && setCurrentTab("personal")}
        >
          <Text style={[localStyles.stepText, currentTab === "personal" && localStyles.stepTextActive]}>
            1. Personal
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[localStyles.stepTab, currentTab === "telemetry" && localStyles.stepTabActive]}
          onPress={() => validateTab("personal") && setCurrentTab("telemetry")}
        >
          <Text style={[localStyles.stepText, currentTab === "telemetry" && localStyles.stepTextActive]}>
            2. Telemetry
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[localStyles.stepTab, currentTab === "motor" && localStyles.stepTabActive]}
          onPress={() =>
            validateTab("personal") && validateTab("telemetry") && setCurrentTab("motor")
          }
        >
          <Text style={[localStyles.stepText, currentTab === "motor" && localStyles.stepTextActive]}>
            3. Motor Feel
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[localStyles.stepTab, currentTab === "terrain" && localStyles.stepTabActive]}
          onPress={() =>
            validateTab("personal") &&
            validateTab("telemetry") &&
            validateTab("motor") &&
            setCurrentTab("terrain")
          }
        >
          <Text style={[localStyles.stepText, currentTab === "terrain" && localStyles.stepTextActive]}>
            4. Terrains
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main card */}
      <View style={globalStyles.card}>
        {errorMessage && (
          <View style={[globalStyles.alert, globalStyles.alertError]}>
            <Text style={globalStyles.alertTextError}>{errorMessage}</Text>
          </View>
        )}

        {/* TAB 1: PERSONAL */}
        {currentTab === "personal" && (
          <View>
            <Text style={globalStyles.label}>
              Full Name <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. Ignacio Perez"
              placeholderTextColor={Colors.textSecondary}
              value={riderName}
              onChangeText={setRiderName}
            />

            <Text style={globalStyles.label}>Email Address</Text>
            <TextInput
              style={[globalStyles.input, { opacity: 0.5 }]}
              editable={false}
              value={riderEmail}
            />

            <Text style={globalStyles.label}>
              Field Test <Text style={globalStyles.required}>*</Text>
            </Text>
            <PickerComponent
              selectedValue={selectedFieldTest}
              onValueChange={setSelectedFieldTest}
              items={[
                { label: "Select a field test...", value: "", enabled: false },
                ...fieldTests.map((ft) => ({ label: ft.name, value: ft.id })),
              ]}
              style={{ marginBottom: 20 }}
            />
          </View>
        )}

        {/* TAB 2: TELEMETRY */}
        {currentTab === "telemetry" && (
          <View>
            <Text style={globalStyles.label}>
              Ride Date (YYYY-MM-DD) <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={Colors.textSecondary}
              value={rideDate}
              onChangeText={setRideDate}
            />

            <Text style={globalStyles.label}>
              Bike Code <Text style={globalStyles.required}>*</Text>
            </Text>
            {loadingBikes ? (
              <ActivityIndicator color={Colors.primary} style={{ marginBottom: 20 }} />
            ) : (
              <PickerComponent
                selectedValue={selectedBike}
                onValueChange={setSelectedBike}
                items={
                  bikes.length === 0
                    ? [{ label: "No bikes configured...", value: "", enabled: false }]
                    : bikes.map((b) => ({ label: b.bikecode, value: b.bikecode }))
                }
                style={{ marginBottom: 20 }}
              />
            )}

            <View style={localStyles.motorPreview}>
              <Text style={localStyles.motorLabel}>Resolved Motor Type:</Text>
              <Text style={localStyles.motorValue}>{resolvedMotorType}</Text>
            </View>

            <Text style={globalStyles.label}>
              Distance Ridden (km) <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. 45"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="number-pad"
              value={distanceKm}
              onChangeText={setDistanceKm}
            />

            <Text style={globalStyles.label}>
              Elevation / Desnivel positivo (m) <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. 850"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="number-pad"
              value={elevationM}
              onChangeText={setElevationM}
            />

            <Text style={globalStyles.label}>
              Initial Battery (%) <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. 100"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="number-pad"
              value={initialBattery}
              onChangeText={setInitialBattery}
            />

            <Text style={globalStyles.label}>
              Final Battery (%) <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. 15"
              placeholderTextColor={Colors.textSecondary}
              keyboardType="number-pad"
              value={finalBattery}
              onChangeText={setFinalBattery}
            />
          </View>
        )}

        {/* TAB 3: MOTOR */}
        {currentTab === "motor" && (
          <View>
            {/* Startup */}
            <Text style={globalStyles.label}>Motor Startup</Text>
            <View style={globalStyles.radioContainer}>
              {["Smooth", "Intermediate", "Harsh", "Other"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    globalStyles.radioCard,
                    motorStartup === option && globalStyles.radioCardActive,
                  ]}
                  onPress={() => setMotorStartup(option)}
                >
                  <Text
                    style={[
                      globalStyles.radioCardText,
                      motorStartup === option && globalStyles.radioCardTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Stop */}
            <Text style={globalStyles.label}>Motor Stop</Text>
            <View style={globalStyles.radioContainer}>
              {["Smooth", "Intermediate", "Harsh", "Other"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    globalStyles.radioCard,
                    motorStop === option && globalStyles.radioCardActive,
                  ]}
                  onPress={() => setMotorStop(option)}
                >
                  <Text
                    style={[
                      globalStyles.radioCardText,
                      motorStop === option && globalStyles.radioCardTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Assistance */}
            <Text style={globalStyles.label}>Assistance Mode Feel</Text>
            <View style={globalStyles.radioContainer}>
              {["Smooth", "Intermediate", "Harsh"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    globalStyles.radioCard,
                    assistance === option && globalStyles.radioCardActive,
                  ]}
                  onPress={() => setAssistance(option)}
                >
                  <Text
                    style={[
                      globalStyles.radioCardText,
                      assistance === option && globalStyles.radioCardTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={globalStyles.label}>
              Power Feeling <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. Progressive and firm power delivery"
              placeholderTextColor={Colors.textSecondary}
              value={powerFeeling}
              onChangeText={setPowerFeeling}
            />

            <Text style={globalStyles.label}>
              Motor Feel / Noise <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. Very silent, no vibrations"
              placeholderTextColor={Colors.textSecondary}
              value={motorFeel}
              onChangeText={setMotorFeel}
            />

            {/* Motor Error */}
            <Text style={globalStyles.label}>Motor Error?</Text>
            <View style={globalStyles.radioContainer}>
              {["Yes", "No"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    globalStyles.radioCard,
                    motorError === option && globalStyles.radioCardActive,
                  ]}
                  onPress={() => setMotorError(option)}
                >
                  <Text
                    style={[
                      globalStyles.radioCardText,
                      motorError === option && globalStyles.radioCardTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {motorError === "Yes" && (
              <View>
                <Text style={globalStyles.label}>
                  Error Description <Text style={globalStyles.required}>*</Text>
                </Text>
                <TextInput
                  style={globalStyles.input}
                  placeholder="e.g. Error code 03 during steep climb"
                  placeholderTextColor={Colors.textSecondary}
                  value={errorDescription}
                  onChangeText={setErrorDescription}
                />
              </View>
            )}

            {/* General Comments */}
            <Text style={globalStyles.label}>
              General Comments <Text style={globalStyles.required}>*</Text>
            </Text>
            <TextInput
              style={globalStyles.input}
              placeholder="e.g. Excellent motor performance, very fun ride."
              placeholderTextColor={Colors.textSecondary}
              value={comments}
              onChangeText={setComments}
            />

            {/* Use App */}
            <Text style={globalStyles.label}>Did you use the bike app?</Text>
            <View style={globalStyles.radioContainer}>
              {["Yes", "No"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    globalStyles.radioCard,
                    useApp === option && globalStyles.radioCardActive,
                  ]}
                  onPress={() => setUseApp(option)}
                >
                  <Text
                    style={[
                      globalStyles.radioCardText,
                      useApp === option && globalStyles.radioCardTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {useApp === "Yes" && (
              <View>
                <Text style={globalStyles.label}>
                  App Experience <Text style={globalStyles.required}>*</Text>
                </Text>
                <TextInput
                  style={globalStyles.input}
                  placeholder="e.g. Swift connection, intuitive layout"
                  placeholderTextColor={Colors.textSecondary}
                  value={appExperience}
                  onChangeText={setAppExperience}
                />
              </View>
            )}
          </View>
        )}

        {/* TAB 4: TERRAIN */}
        {currentTab === "terrain" && (
          <View>
            <Text style={globalStyles.label}>Testing Dynamic Mode?</Text>
            <View style={globalStyles.radioContainer}>
              {["Yes", "No"].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    globalStyles.radioCard,
                    testDynamicMode === option && globalStyles.radioCardActive,
                  ]}
                  onPress={() => setTestDynamicMode(option)}
                >
                  <Text
                    style={[
                      globalStyles.radioCardText,
                      testDynamicMode === option && globalStyles.radioCardTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {testDynamicMode === "Yes" && (
              <View>
                <Text style={globalStyles.label}>
                  Experience with AUTO mode <Text style={globalStyles.required}>*</Text>
                </Text>
                <TextInput
                  style={[globalStyles.input, globalStyles.textArea]}
                  placeholder="Did it feel intuitive, smooth, predictable?..."
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  value={autoModeExperience}
                  onChangeText={setAutoModeExperience}
                />

                {/* Flat Terrain */}
                <Text style={globalStyles.label}>Flat Terrain Assistance</Text>
                <View style={globalStyles.radioContainer}>
                  {[
                    "Too much assistance",
                    "Not enough assistance",
                    "Appropriate assistance",
                    "Other",
                  ].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        globalStyles.radioCard,
                        flatAssistance === option && globalStyles.radioCardActive,
                      ]}
                      onPress={() => setFlatAssistance(option)}
                    >
                      <Text
                        style={[
                          globalStyles.radioCardText,
                          flatAssistance === option && globalStyles.radioCardTextActive,
                        ]}
                      >
                        {option.split(" ")[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={globalStyles.label}>
                  Flat Terrain Perception <Text style={globalStyles.required}>*</Text>
                </Text>
                <TextInput
                  style={[globalStyles.input, globalStyles.textArea]}
                  placeholder="Explain acceleration, cadence, motor engagement..."
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  value={flatPerception}
                  onChangeText={setFlatPerception}
                />

                {/* Moderate Terrain */}
                <Text style={globalStyles.label}>Moderate Terrain Assistance</Text>
                <View style={globalStyles.radioContainer}>
                  {[
                    "Too much assistance",
                    "Not enough assistance",
                    "Appropriate assistance",
                    "Other",
                  ].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        globalStyles.radioCard,
                        moderateAssistance === option && globalStyles.radioCardActive,
                      ]}
                      onPress={() => setModerateAssistance(option)}
                    >
                      <Text
                        style={[
                          globalStyles.radioCardText,
                          moderateAssistance === option && globalStyles.radioCardTextActive,
                        ]}
                      >
                        {option.split(" ")[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={globalStyles.label}>
                  Moderate Terrain Perception <Text style={globalStyles.required}>*</Text>
                </Text>
                <TextInput
                  style={[globalStyles.input, globalStyles.textArea]}
                  placeholder="Behavior during small climbs..."
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  value={moderatePerception}
                  onChangeText={setModeratePerception}
                />

                {/* Steep Terrain */}
                <Text style={globalStyles.label}>Steep Terrain Assistance</Text>
                <View style={globalStyles.radioContainer}>
                  {[
                    "Too much assistance",
                    "Not enough assistance",
                    "Appropriate assistance",
                    "Other",
                  ].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        globalStyles.radioCard,
                        steepAssistance === option && globalStyles.radioCardActive,
                      ]}
                      onPress={() => setSteepAssistance(option)}
                    >
                      <Text
                        style={[
                          globalStyles.radioCardText,
                          steepAssistance === option && globalStyles.radioCardTextActive,
                        ]}
                      >
                        {option.split(" ")[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={globalStyles.label}>
                  Steep Terrain Perception <Text style={globalStyles.required}>*</Text>
                </Text>
                <TextInput
                  style={[globalStyles.input, globalStyles.textArea]}
                  placeholder="Behavior during very steep climbs..."
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  value={steepPerception}
                  onChangeText={setSteepPerception}
                />

                {/* Technical Terrain */}
                <Text style={globalStyles.label}>Technical Terrain Assistance</Text>
                <View style={globalStyles.radioContainer}>
                  {[
                    "Too much assistance",
                    "Not enough assistance",
                    "Appropriate assistance",
                    "Other",
                  ].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        globalStyles.radioCard,
                        technicalAssistance === option && globalStyles.radioCardActive,
                      ]}
                      onPress={() => setTechnicalAssistance(option)}
                    >
                      <Text
                        style={[
                          globalStyles.radioCardText,
                          technicalAssistance === option && globalStyles.radioCardTextActive,
                        ]}
                      >
                        {option.split(" ")[0]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={globalStyles.label}>
                  Technical Terrain Perception <Text style={globalStyles.required}>*</Text>
                </Text>
                <TextInput
                  style={[globalStyles.input, globalStyles.textArea]}
                  placeholder="Engagement in rocky, root-heavy or loose soil climbs..."
                  placeholderTextColor={Colors.textSecondary}
                  multiline
                  value={technicalPerception}
                  onChangeText={setTechnicalPerception}
                />
              </View>
            )}

            {/* Suggested Improvements */}
            <Text style={globalStyles.label}>Suggested Improvements</Text>
            <TextInput
              style={[globalStyles.input, globalStyles.textArea]}
              placeholder="What could be improved in terms of motor feeling or dynamic assistance?..."
              placeholderTextColor={Colors.textSecondary}
              multiline
              value={suggestedImprovements}
              onChangeText={setSuggestedImprovements}
            />
          </View>
        )}
      </View>

      {/* Navigation Footer */}
      <View style={localStyles.footer}>
        {currentTab !== "personal" ? (
          <TouchableOpacity
            style={[globalStyles.button, globalStyles.buttonSecondary, { flex: 1, marginRight: 10 }]}
            onPress={handleBack}
            disabled={loading}
          >
            <Text style={[globalStyles.buttonText, globalStyles.buttonTextSecondary]}>Back</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[globalStyles.button, globalStyles.buttonSecondary, { flex: 1, marginRight: 10 }]}
            onPress={onNavigateBack}
            disabled={loading}
          >
            <Text style={[globalStyles.buttonText, globalStyles.buttonTextSecondary]}>Cancel</Text>
          </TouchableOpacity>
        )}

        {currentTab !== "terrain" ? (
          <TouchableOpacity
            style={[globalStyles.button, globalStyles.buttonPrimary, { flex: 1 }]}
            onPress={handleNext}
          >
            <Text style={globalStyles.buttonText}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[globalStyles.button, globalStyles.buttonPrimary, { flex: 1 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={Colors.textPrimary} />
            ) : (
              <Text style={globalStyles.buttonText}>Submit Review</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const localStyles = StyleSheet.create({
  stepIndicatorContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderColor,
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  stepTab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    backgroundColor: "transparent",
  },
  stepTabActive: {
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  stepText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
    textAlign: "center",
    paddingHorizontal: 2,
  },
  stepTextActive: {
    color: Colors.textPrimary,
    fontWeight: "700",
  },
  pickerContainer: {
    backgroundColor: Colors.bgInput,
    borderColor: Colors.borderColor,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 20,
    overflow: "hidden",
    justifyContent: "center",
  },
  picker: {
    ...Platform.select({
      web: {
        backgroundColor: Colors.bgInput,
        color: Colors.textPrimary,
        borderWidth: 0,
        outline: "none",
        padding: 12,
        height: 44,
        fontFamily: "inherit",
        fontSize: 14,
      },
      default: {
        height: 50,
        color: Colors.textPrimary,
      },
    }),
  },
  motorPreview: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(99, 102, 241, 0.05)",
    borderColor: Colors.borderColor,
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  motorLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  motorValue: {
    color: Colors.accentCyan,
    fontSize: 13,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 40,
  },
  successContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: Colors.bgMain,
  },
  successIcon: {
    fontSize: 48,
    textAlign: "center",
    marginBottom: 16,
  },
});

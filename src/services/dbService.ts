import { supabase } from "./supabase";
import type { FieldTest, Bike, CreateRideLogDTO, CreateRideFeedbackDTO } from "../types/types";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface UserCapabilities {
  canViewDashboard: boolean;
  canEditData: boolean;
  canImportExcel: boolean;
}

export interface UserSession {
  id: string;
  email: string;
  role: "rider" | "viewer" | "admin";
  capabilities: UserCapabilities;
}

export class DBService {
  /**
   * Retrieves user session profile and capabilities.
   */
  static async getUserSession(): Promise<UserSession | null> {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session || !session.user || !session.user.email) {
      return null;
    }
    const email = session.user.email;
    const userId = session.user.id;

    // 1. Check if user is admin
    let isAdmin = false;
    try {
      const { data, error: queryErr } = await supabase
        .from("app_admins")
        .select("email")
        .ilike("email", email.trim().toLowerCase())
        .maybeSingle();

      if (!queryErr && data) {
        isAdmin = true;
      }
    } catch (err) {
      console.error("Error checking admin status:", err);
    }

    // 2. Check if Mahle employee
    const isMahle = email.toLowerCase().endsWith("@mahle.com") || email.toLowerCase().endsWith("@mahle");

    let role: "rider" | "viewer" | "admin" = "rider";
    if (isAdmin) {
      role = "admin";
    } else if (isMahle) {
      role = "viewer";
    }

    const capabilities: UserCapabilities = {
      canViewDashboard: role === "viewer" || role === "admin",
      canEditData: role === "admin",
      canImportExcel: role === "admin",
    };

    return {
      id: userId,
      email,
      role,
      capabilities,
    };
  }

  /**
   * Get all active Field Tests.
   */
  static async getFieldTests(): Promise<FieldTest[]> {
    const { data, error } = await supabase
      .from("field_test")
      .select("id, name")
      .order("name", { ascending: true });

    if (error) throw error;
    return data || [];
  }

  /**
   * Get all active bikes associated with a Field Test.
   */
  static async getBikesByFieldTest(fieldTestId: string): Promise<Bike[]> {
    const { data, error } = await supabase
      .from("bike_field_test")
      .select("bikes(id, bikecode, motortype)")
      .eq("field_test_id", fieldTestId)
      .is("end_at", null);

    if (error) throw error;

    return (data || [])
      .map((item: any) => item.bikes)
      .filter(Boolean)
      .sort((a: any, b: any) => a.bikecode.localeCompare(b.bikecode));
  }

  /**
   * Resolve active motor type based on component history or fallback to bikes table.
   */
  static async resolveMotorType(bikeId: string, bikeCode: string, rideDate: Date): Promise<string | null> {
    const { data: history, error: histError } = await supabase
      .from("bike_component_history")
      .select("component_type_code, start_at, end_at")
      .eq("bike_id", bikeId)
      .eq("component_type", "motor");

    if (histError) {
      console.error("Error fetching motor history:", histError);
    }

    if (history && history.length > 0) {
      const sortedHistory = [...history].sort(
        (a, b) => new Date(b.start_at).getTime() - new Date(a.start_at).getTime()
      );

      const activeMotor = sortedHistory.find((h) => {
        const s = new Date(h.start_at);
        const e = h.end_at ? new Date(h.end_at) : null;
        return rideDate >= s && (!e || rideDate <= e);
      });

      if (activeMotor && activeMotor.component_type_code) {
        return activeMotor.component_type_code;
      }
    }

    const { data: bike, error: bikeError } = await supabase
      .from("bikes")
      .select("motortype")
      .eq("id", bikeId)
      .maybeSingle();

    if (bikeError) {
      console.error("Error fetching bike fallback motortype:", bikeError);
    }

    return bike ? bike.motortype : null;
  }

  /**
   * Save a ride review with its feedback.
   */
  static async saveRideWithFeedback(
    rideDto: Omit<CreateRideLogDTO, "motor_type">,
    feedbackDto: Omit<CreateRideFeedbackDTO, "ride_id">
  ): Promise<void> {
    // 1. Fetch the bike details to get its ID
    const { data: bike, error: bikeError } = await supabase
      .from("bikes")
      .select("id, bikecode, motortype")
      .ilike("bikecode", rideDto.bike_code.trim())
      .maybeSingle();

    if (bikeError) throw bikeError;
    if (!bike) {
      throw new Error(`Bike with code '${rideDto.bike_code}' not found.`);
    }

    // 2. Resolve the active motor type dynamically for the ride date
    const rideDate = new Date(rideDto.completion_date_txt);
    const resolvedMotorType = await this.resolveMotorType(bike.id, bike.bikecode, rideDate);

    // Generate a client-side UUID to avoid needing to select back the ID (which triggers SELECT RLS policies)
    const rideId = DBService.generateUUID();

    // 3. Insert ride log
    const { error: rideInsertError } = await supabase
      .from("test_ride_log")
      .insert({
        id: rideId,
        ride_date_txt: rideDto.ride_date_txt,
        completion_date_txt: rideDto.completion_date_txt,
        bike_code: rideDto.bike_code,
        bike_code_sanitized: rideDto.bike_code.toLowerCase().replace(/\s+/g, ""),
        distance_km: rideDto.distance_km,
        elevation_m: rideDto.elevation_m ?? null,
        motor_type: resolvedMotorType
      });

    if (rideInsertError) throw rideInsertError;

    // 4. Insert feedback
    const { error: feedbackInsertError } = await supabase
      .from("test_ride_feedback")
      .insert({
        ride_id: rideId,
        rider_name: feedbackDto.rider_name,
        rider_email: feedbackDto.rider_email ?? null,
        initial_battery: feedbackDto.initial_battery ?? null,
        final_battery: feedbackDto.final_battery ?? null,
        motor_startup: feedbackDto.motor_startup ?? null,
        motor_stop: feedbackDto.motor_stop ?? null,
        assistance: feedbackDto.assistance ?? null,
        power_feeling: feedbackDto.power_feeling ?? null,
        motor_feel: feedbackDto.motor_feel ?? null,
        motor_error: feedbackDto.motor_error ?? null,
        error_description: feedbackDto.error_description ?? null,
        comments: feedbackDto.comments ?? null,
        use_app: feedbackDto.use_app ?? null,
        app_experience: feedbackDto.app_experience ?? null,
        test_dynamic_mode: feedbackDto.test_dynamic_mode ?? null,
        auto_mode_experience: feedbackDto.auto_mode_experience ?? null,
        flat_terrain_assistance: feedbackDto.flat_terrain_assistance ?? null,
        flat_terrain_perception: feedbackDto.flat_terrain_perception ?? null,
        moderate_terrain_assistance: feedbackDto.moderate_terrain_assistance ?? null,
        moderate_terrain_perception: feedbackDto.moderate_terrain_perception ?? null,
        steep_terrain_assistance: feedbackDto.steep_terrain_assistance ?? null,
        steep_terrain_perception: feedbackDto.steep_terrain_perception ?? null,
        technical_terrain_assistance: feedbackDto.technical_terrain_assistance ?? null,
        technical_terrain_perception: feedbackDto.technical_terrain_perception ?? null,
        suggested_improvements: feedbackDto.suggested_improvements ?? null
      });

    if (feedbackInsertError) throw feedbackInsertError;

    // Cache the submission locally to allow riders to view their recent submissions on this device
    try {
      const localKey = `recent_submissions_${(feedbackDto.rider_email || "").trim().toLowerCase()}`;
      const existingRaw = await AsyncStorage.getItem(localKey);
      const list = existingRaw ? JSON.parse(existingRaw) : [];

      const newLocalSubmission = {
        id: rideId,
        ride_date_txt: rideDto.ride_date_txt,
        bike_code: rideDto.bike_code,
        distance_km: rideDto.distance_km,
        elevation_m: rideDto.elevation_m ?? null,
        test_ride_feedback: {
          rider_name: feedbackDto.rider_name,
          rider_email: feedbackDto.rider_email ?? ""
        }
      };

      const updatedList = [newLocalSubmission, ...list].slice(0, 10);
      await AsyncStorage.setItem(localKey, JSON.stringify(updatedList));
    } catch (localErr) {
      console.error("Failed to save submission locally:", localErr);
    }
  }

  static async getRecentRidesByEmail(email: string): Promise<any[]> {
    let dbData: any[] = [];
    try {
      const { data, error } = await supabase
        .from("test_ride_log")
        .select(`
          id,
          ride_date_txt,
          bike_code,
          distance_km,
          elevation_m,
          test_ride_feedback!inner (
            rider_name,
            rider_email
          )
        `)
        .eq("test_ride_feedback.rider_email", email)
        .order("ride_date_txt", { ascending: false })
        .limit(10);

      if (!error && data) {
        dbData = data;
      } else if (error) {
        console.error("Error fetching recent rides from DB:", error);
      }
    } catch (err) {
      console.error("Exception fetching recent rides from DB:", err);
    }

    // Load locally cached submissions
    let localData: any[] = [];
    try {
      const localKey = `recent_submissions_${email.trim().toLowerCase()}`;
      const existingRaw = await AsyncStorage.getItem(localKey);
      if (existingRaw) {
        localData = JSON.parse(existingRaw);
      }
    } catch (localErr) {
      console.error("Failed to read local submissions:", localErr);
    }

    // Merge DB data and local data, preventing duplicates by id
    const mergedMap = new Map<string, any>();
    
    // Add local data first
    localData.forEach(item => mergedMap.set(item.id, item));
    
    // Add DB data (overwrites local draft if there is a match)
    dbData.forEach(item => mergedMap.set(item.id, item));

    const mergedList = Array.from(mergedMap.values());

    // Sort by date descending
    mergedList.sort((a, b) => {
      const dateA = new Date(a.ride_date_txt || "").getTime();
      const dateB = new Date(b.ride_date_txt || "").getTime();
      return dateB - dateA;
    });

    return mergedList.slice(0, 10);
  }

  /**
   * Helper to generate UUID v4 on the client side.
   */
  static generateUUID(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}

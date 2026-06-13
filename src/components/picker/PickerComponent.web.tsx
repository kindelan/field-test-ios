import React from "react";
import { View, StyleSheet } from "react-native";
import { Colors } from "../../theme/styles";

interface PickerItem {
  label: string;
  value: string;
  enabled?: boolean;
}

interface PickerComponentProps {
  selectedValue: string;
  onValueChange: (value: string) => void;
  items: PickerItem[];
  style?: any;
}

export default function PickerComponent({
  selectedValue,
  onValueChange,
  items,
  style,
}: PickerComponentProps) {
  return (
    <View style={[styles.container, style]}>
      <select
        value={selectedValue}
        onChange={(e) => onValueChange(e.target.value)}
        style={{
          width: "100%",
          backgroundColor: Colors.bgInput,
          color: Colors.textPrimary,
          border: "none",
          outline: "none",
          padding: "12px 16px",
          borderRadius: "8px",
          fontSize: "14px",
          fontFamily: "inherit",
          appearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 12px center",
          backgroundSize: "16px",
          paddingRight: "40px",
          cursor: "pointer",
        }}
      >
        {items.map((item) => (
          <option
            key={item.value}
            value={item.value}
            disabled={item.enabled === false}
          >
            {item.label}
          </option>
        ))}
      </select>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    overflow: "hidden",
  },
});

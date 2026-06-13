import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  SafeAreaView,
} from "react-native";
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
  const [modalVisible, setModalVisible] = useState(false);

  const selectedItem = items.find((item) => item.value === selectedValue) || items[0];

  const handleSelect = (value: string) => {
    onValueChange(value);
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.buttonText}>
          {selectedItem ? selectedItem.label : "Select option..."}
        </Text>
        <Text style={styles.chevron}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPressOut={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={{ flex: 1 }}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select an option</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text style={styles.closeButton}>Done</Text>
                </TouchableOpacity>
              </View>

              <FlatList
                data={items}
                keyExtractor={(item) => item.value}
                renderItem={({ item }) => {
                  const isSelected = item.value === selectedValue;
                  const isPlaceholder = item.value === "";
                  return (
                    <TouchableOpacity
                      style={[
                        styles.itemButton,
                        isSelected && styles.itemButtonSelected,
                      ]}
                      disabled={item.enabled === false}
                      onPress={() => handleSelect(item.value)}
                    >
                      <Text
                        style={[
                          styles.itemText,
                          isSelected && styles.itemTextSelected,
                          isPlaceholder && styles.itemTextPlaceholder,
                          item.enabled === false && styles.itemTextDisabled,
                        ]}
                      >
                        {item.label}
                      </Text>
                      {isSelected && <Text style={styles.checkIcon}>✓</Text>}
                    </TouchableOpacity>
                  );
                }}
                contentContainerStyle={styles.list}
              />
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bgInput,
    borderColor: Colors.borderColor,
    borderWidth: 1,
    borderRadius: 8,
    overflow: "hidden",
  },
  button: {
    height: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  buttonText: {
    color: Colors.textPrimary,
    fontSize: 14,
  },
  chevron: {
    color: Colors.textSecondary,
    fontSize: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.bgCard,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    height: 350,
    borderWidth: 1,
    borderColor: Colors.borderColor,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderColor,
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: 16,
    fontWeight: "bold",
  },
  closeButton: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: "600",
  },
  list: {
    paddingHorizontal: 8,
    paddingVertical: 10,
  },
  itemButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 2,
  },
  itemButtonSelected: {
    backgroundColor: "rgba(99, 102, 241, 0.15)", // semi-transparent primary
  },
  itemText: {
    color: Colors.textPrimary,
    fontSize: 14,
  },
  itemTextSelected: {
    color: Colors.primary,
    fontWeight: "600",
  },
  itemTextPlaceholder: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  itemTextDisabled: {
    color: Colors.textSecondary,
    opacity: 0.5,
  },
  checkIcon: {
    color: Colors.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
});

import { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";

import { getMemberById, renewMember } from "@/database/db";
import { scheduleExpiryNotifications } from "@/utils/notifications";

export default function RenewMember() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [member, setMember] = useState<any>(null);
  const [newEndDate, setNewEndDate] = useState(new Date());
  const [amount, setAmount] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const loadMember = async () => {
    if (!id) return;
    const mem = await getMemberById(Number(id));
    setMember(mem);
  };

  useEffect(() => {
    loadMember();
  }, [id]);

  const handleRenew = async () => {
    if (!amount) {
      Alert.alert("Error", "Please enter amount");
      return;
    }

    const formatted = newEndDate.toISOString().split("T")[0];

    await renewMember(Number(id), formatted, Number(amount));

    // re-schedule notifications for new expiry
    await scheduleExpiryNotifications(member.name, formatted);

    Alert.alert("Success", "Membership renewed successfully!");

    router.push(`/member/${id}`);
  };

  if (!member) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 10 }}>
        Renew Membership
      </Text>

      <Text style={{ fontSize: 18, marginBottom: 5 }}>
        Member: {member.name}
      </Text>

      <Text style={{ marginBottom: 20 }}>Current Expiry: {member.endDate}</Text>

      {/* Amount */}
      <TextInput
        placeholder="Enter amount paid"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        style={{
          borderWidth: 1,
          padding: 12,
          borderRadius: 8,
          marginBottom: 20,
        }}
      />

      {/* New Expiry Date */}
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={{
          padding: 14,
          borderWidth: 1,
          borderRadius: 8,
          marginBottom: 20,
        }}
      >
        <Text>New End Date: {newEndDate.toDateString()}</Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePicker
          value={newEndDate}
          mode="date"
          onChange={(e, selected) => {
            setShowPicker(false);
            if (selected) setNewEndDate(selected);
          }}
        />
      )}

      {/* Submit Button */}
      <TouchableOpacity
        onPress={handleRenew}
        style={{
          backgroundColor: "#007bff",
          padding: 16,
          borderRadius: 10,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "bold" }}>
          Renew Now
        </Text>
      </TouchableOpacity>
    </View>
  );
}

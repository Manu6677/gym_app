import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { addMember } from "@/database/db";
import { scheduleExpiryNotifications } from "@/utils/notifications";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AddScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);

  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Pick Photo
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  // Save Member
  const handleSave = async () => {
    if (!name || !amount) {
      Alert.alert("Error", "Please enter name and amount");
      return;
    }

    const member = {
      name,
      phone,
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      amount: Number(amount),
      photoUri: photo ?? "",
    };

    await addMember(member);

    // schedule notifications
    await scheduleExpiryNotifications(member.name, member.endDate);

    Alert.alert("Success", "Member Added Successfully!");
    setName("");
    setPhone("");
    setAmount("");
    setPhoto(null);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1, padding: 15 }}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 20 }}>
            Add New Member
          </Text>

          {/* IMAGE PICKER */}
          <TouchableOpacity
            onPress={pickImage}
            style={{
              height: 140,
              width: 140,
              borderRadius: 10,
              backgroundColor: "#eee",
              alignItems: "center",
              justifyContent: "center",
              alignSelf: "center",
              marginBottom: 20,
            }}
          >
            {photo ? (
              <Image
                source={{ uri: photo }}
                style={{ height: 140, width: 140, borderRadius: 10 }}
              />
            ) : (
              <Text>Select Photo</Text>
            )}
          </TouchableOpacity>

          {/* NAME */}
          <TextInput
            placeholder="Name"
            value={name}
            onChangeText={setName}
            style={{
              borderWidth: 1,
              padding: 12,
              borderRadius: 8,
              marginBottom: 10,
            }}
          />

          {/* PHONE */}
          <TextInput
            placeholder="Phone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={{
              borderWidth: 1,
              padding: 12,
              borderRadius: 8,
              marginBottom: 10,
            }}
          />

          {/* AMOUNT */}
          <TextInput
            placeholder="Amount Paid"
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

          {/* START DATE */}
          <TouchableOpacity
            onPress={() => setShowStartPicker(true)}
            style={{
              padding: 14,
              borderWidth: 1,
              borderRadius: 8,
              marginBottom: 10,
            }}
          >
            <Text>Start Date: {startDate.toDateString()}</Text>
          </TouchableOpacity>

          {showStartPicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              onChange={(e, date) => {
                setShowStartPicker(false);
                if (date) setStartDate(date);
              }}
            />
          )}

          {/* END DATE */}
          <TouchableOpacity
            onPress={() => setShowEndPicker(true)}
            style={{
              padding: 14,
              borderWidth: 1,
              borderRadius: 8,
              marginBottom: 20,
            }}
          >
            <Text>End Date: {endDate.toDateString()}</Text>
          </TouchableOpacity>

          {showEndPicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              onChange={(e, date) => {
                setShowEndPicker(false);
                if (date) setEndDate(date);
              }}
            />
          )}

          {/* SAVE BUTTON */}
          <TouchableOpacity
            onPress={handleSave}
            style={{
              backgroundColor: "#007bff",
              padding: 16,
              borderRadius: 10,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff", fontSize: 16, fontWeight: "bold" }}>
              Save Member
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

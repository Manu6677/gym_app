import { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getMemberById, getPaymentHistory } from "@/database/db";

export default function MemberProfile() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [member, setMember] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  const loadData = async () => {
    if (!id) return;

    const mem = await getMemberById(Number(id));
    setMember(mem);

    const his = await getPaymentHistory(Number(id));
    setHistory(his);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (!member) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const isExpired = new Date(member.endDate) < new Date();

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      {/* Member Photo */}
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        {member.photoUri ? (
          <Image
            source={{ uri: member.photoUri }}
            style={{ width: 150, height: 150, borderRadius: 10 }}
          />
        ) : (
          <View
            style={{
              width: 150,
              height: 150,
              borderRadius: 10,
              backgroundColor: "#ddd",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text>No Photo</Text>
          </View>
        )}
      </View>

      {/* Member Info */}
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 24, fontWeight: "bold" }}>{member.name}</Text>
        <Text style={{ fontSize: 16, opacity: 0.7 }}>
          Phone: {member.phone}
        </Text>

        <Text style={{ marginTop: 10 }}>Start Date: {member.startDate}</Text>
        <Text style={{ marginBottom: 10 }}>
          End Date:{" "}
          <Text
            style={{ color: isExpired ? "red" : "green", fontWeight: "bold" }}
          >
            {member.endDate}
          </Text>
        </Text>

        <Text style={{ fontSize: 16 }}>
          Last Paid:{" "}
          <Text style={{ fontWeight: "bold" }}>₹{member.amount}</Text>
        </Text>
      </View>

      {/* Renew Button */}
      <TouchableOpacity
        onPress={() => router.push(`/member/renew?id=${member.id}`)}
        style={{
          backgroundColor: "#007bff",
          padding: 15,
          borderRadius: 10,
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <Text style={{ color: "white", fontSize: 16, fontWeight: "bold" }}>
          Renew Membership
        </Text>
      </TouchableOpacity>

      {/* Payment History */}
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 10 }}>
        Payment History
      </Text>

      {history.length === 0 ? (
        <Text>No previous payments.</Text>
      ) : (
        history.map((p) => (
          <View
            key={p.id}
            style={{
              padding: 12,
              borderRadius: 10,
              backgroundColor: "#f0f0f0",
              marginBottom: 8,
            }}
          >
            <Text>Amount: ₹{p.amount}</Text>
            <Text>Date: {p.date}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

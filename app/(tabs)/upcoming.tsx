import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { getUpcomingMembers } from "@/database/db";
import { SafeAreaView } from "react-native-safe-area-context";

export default function UpcomingScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<number>(0);
  const [members, setMembers] = useState<any[]>([]);

  const loadMembers = async () => {
    let data;

    if (filter === 0) {
      data = await getUpcomingMembers(null); // all upcoming
    } else {
      data = await getUpcomingMembers(filter);
    }

    setMembers(data);
  };

  useEffect(() => {
    loadMembers();
  }, [filter]);

  const filters = [
    { label: "All", value: 0 },
    { label: "7 Days", value: 7 },
    { label: "15 Days", value: 15 },
    { label: "30 Days", value: 30 },
  ];

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      onPress={() => router.push(`/member/${item.id}`)}
      style={{
        padding: 15,
        marginVertical: 6,
        borderWidth: 1,
        borderRadius: 10,
        backgroundColor: "#fff",
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "bold" }}>{item.name}</Text>
      <Text style={{ opacity: 0.7 }}>Phone: {item.phone}</Text>
      <Text style={{ opacity: 0.7 }}>Expiry: {item.endDate}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1, padding: 15 }}>
        <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 10 }}>
          Upcoming Expiries
        </Text>

        {/* FILTER BUTTONS */}
        <View style={{ flexDirection: "row", marginBottom: 15 }}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.value}
              onPress={() => setFilter(f.value)}
              style={{
                padding: 10,
                paddingHorizontal: 15,
                borderRadius: 8,
                marginRight: 10,
                backgroundColor: filter === f.value ? "#007bff" : "#ddd",
              }}
            >
              <Text style={{ color: filter === f.value ? "#fff" : "#000" }}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* LIST */}
        {members.length === 0 ? (
          <Text>No upcoming expiries.</Text>
        ) : (
          <FlatList
            data={members}
            renderItem={renderItem}
            keyExtractor={(i) => i.id.toString()}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

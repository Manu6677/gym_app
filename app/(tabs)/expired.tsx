import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { getExpiredMembers } from "@/database/db";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ExpiredScreen() {
  const router = useRouter();

  const [filter, setFilter] = useState<number>(0);
  const [members, setMembers] = useState<any[]>([]);

  const loadMembers = async () => {
    let data;

    if (filter === 0) {
      data = await getExpiredMembers(null); // all expired
    } else {
      data = await getExpiredMembers(filter);
    }

    setMembers(data);
  };

  useEffect(() => {
    loadMembers();
  }, [filter]);

  const filters = [
    { label: "All", value: 0 },
    { label: "7 Days", value: 7 },
    { label: "30 Days", value: 30 },
  ];

  const renderItem = ({ item }: any) => (
    <TouchableOpacity
      onPress={() => router.push(`/member/${item.id}`)}
      style={{
        padding: 15,
        marginVertical: 6,
        borderWidth: 1,
        backgroundColor: "#ffe5e5",
        borderColor: "#ff9999",
        borderRadius: 10,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "bold" }}>{item.name}</Text>
      <Text style={{ opacity: 0.7 }}>Phone: {item.phone}</Text>
      <Text style={{ color: "red", fontWeight: "bold" }}>
        Expired: {item.endDate}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1, padding: 15 }}>
        <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 10 }}>
          Expired Members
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
                backgroundColor: filter === f.value ? "#ff5555" : "#ddd",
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
          <Text>No expired memberships.</Text>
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

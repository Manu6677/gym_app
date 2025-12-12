import { View, Text, TouchableOpacity, ScrollView, Image } from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";

import {
  getAllMembers,
  getUpcomingMembers,
  getExpiredMembers,
} from "@/database/db";

const gymBanner = require("../../assets/images/gym-banner.jpeg");
const whyJoinItems = [
  { icon: "fitness" as const, text: "Certified Trainers" },
  { icon: "barbell" as const, text: "Premium Equipment" },
  { icon: "heart-circle" as const, text: "Clean Environment" },
  { icon: "body" as const, text: "Personal Guidance" },
];

export default function HomeScreen() {
  const router = useRouter();

  const [total, setTotal] = useState(0);
  const [upcoming, setUpcoming] = useState(0);
  const [expired, setExpired] = useState(0);

  const loadStats = async () => {
    const allMembers = await getAllMembers();
    const upcomingMembers = await getUpcomingMembers(7);
    const expiredMembers = await getExpiredMembers(7);

    setTotal(allMembers.length);
    setUpcoming(upcomingMembers.length);
    setExpired(expiredMembers.length);
  };

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );
  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* TOP BANNER */}
        <View className="relative">
          <Image source={gymBanner} className="w-full h-52" />

          <View className="absolute bottom-5 left-5">
            <Text className="text-white text-3xl font-bold drop-shadow-lg">
              Dynamic Gym Muscles
            </Text>
            <Text className="text-white text-sm opacity-90 drop-shadow-lg">
              Train Hard • Stay Strong • Never Quit
            </Text>
          </View>
        </View>

        {/* STATS SECTION */}
        <View className="p-5">
          <Text className="text-2xl font-extrabold mb-4 text-gray-400">
            Dashboard
          </Text>

          <View className="flex flex-row justify-between">
            {/* Total */}
            <View className="w-[32%] bg-blue-600/90 p-4 rounded-2xl items-center shadow-lg">
              <View className="bg-white/20 p-3 rounded-full mb-2">
                <Ionicons name="people" size={26} color="white" />
              </View>
              <Text className="text-white text-3xl font-extrabold">
                {total}
              </Text>
              <Text className="text-white text-xs opacity-90 mt-1">Total</Text>
            </View>

            {/* Upcoming */}
            <View className="w-[32%] bg-orange-500/90 p-4 rounded-2xl items-center shadow-lg">
              <View className="bg-white/20 p-3 rounded-full mb-2">
                <MaterialIcons name="update" size={26} color="white" />
              </View>
              <Text className="text-white text-3xl font-extrabold">
                {upcoming}
              </Text>
              <Text className="text-white text-xs opacity-90 mt-1">
                Upcoming
              </Text>
            </View>

            {/* Expired */}
            <View className="w-[32%] bg-red-500/90 p-4 rounded-2xl items-center shadow-lg">
              <View className="bg-white/20 p-3 rounded-full mb-2">
                <Ionicons name="alert-circle" size={26} color="white" />
              </View>
              <Text className="text-white text-3xl font-extrabold">
                {expired}
              </Text>
              <Text className="text-white text-xs opacity-90 mt-1">
                Expired
              </Text>
            </View>
          </View>
        </View>

        {/* QUICK ACTIONS */}
        <View className="px-5 mt-2">
          <Text className="text-xl font-extrabold mb-4 text-gray-400">
            Quick Actions
          </Text>

          <View className="flex flex-row justify-between">
            {/* Add Member */}
            <TouchableOpacity
              onPress={() => router.push("/add-member")}
              className="w-[32%] bg-blue-600 p-4 rounded-2xl items-center shadow-lg active:scale-95"
            >
              <Ionicons name="person-add" size={26} color="white" />
              <Text className="text-white font-medium mt-2 text-xs">
                Add Member
              </Text>
            </TouchableOpacity>

            {/* Expiring */}
            <TouchableOpacity
              onPress={() => router.push("/upcoming")}
              className="w-[32%] bg-orange-500 p-4 rounded-2xl items-center shadow-lg active:scale-95"
            >
              <Ionicons name="calendar" size={26} color="white" />
              <Text className="text-white font-medium mt-2 text-xs">
                Upcoming
              </Text>
            </TouchableOpacity>

            {/* Expired */}
            <TouchableOpacity
              onPress={() => router.push("/expired")}
              className="w-[32%] bg-red-500 p-4 rounded-2xl items-center shadow-lg active:scale-95"
            >
              <Ionicons name="close-circle" size={26} color="white" />
              <Text className="text-white font-medium mt-2 text-xs">Ended</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* WHY JOIN US */}
        <View className="p-5">
          <Text className="text-xl font-extrabold mb-4 text-gray-400">
            Why Join Us?
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {whyJoinItems.map((item, index) => (
              <View
                key={index}
                className="bg-gray-100 p-5 rounded-xl mr-4 items-center w-36"
              >
                <Ionicons name={item.icon} size={32} color="#007bff" />
                <Text className="mt-3 font-bold text-center">{item.text}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* GYM ADDRESS */}
        <View className="p-5">
          <Text className="text-xl font-extrabold mb-4 text-gray-400">
            Address
          </Text>
          <View className="bg-white p-5 rounded-xl shadow-md">
            <Text className="text-base mb-1">
              Near Shiv Mandir, Raja Chowk,
            </Text>
            <Text className="text-base mb-1">Mandawali, Delhi</Text>
            <Text className="opacity-60">Open: 6 AM – 10 PM</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

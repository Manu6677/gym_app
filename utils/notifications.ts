import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

/**
 * iOS requires handlers to be defined before scheduling
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request permission on app startup
 */
export async function registerForPushNotifications() {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    alert("Notifications permission not granted!");
    return false;
  }

  return true;
}

/**
 * Schedule expiry notifications
 */
export async function scheduleExpiryNotifications(
  name: string,
  endDate: string
) {
  const granted = await registerForPushNotifications();
  if (!granted) return;

  const expiry = new Date(endDate);

  // prevent scheduling in the past
  if (expiry < new Date()) {
    console.log("Date already expired. Skipping notifications.");
    return;
  }

  const twoDaysBefore = new Date(expiry);
  twoDaysBefore.setDate(expiry.getDate() - 2);

  const oneDayBefore = new Date(expiry);
  oneDayBefore.setDate(expiry.getDate() - 1);

  const buildTrigger = (
    date: Date
  ): Notifications.CalendarNotificationTriggerInput => ({
    type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: 9,
    minute: 0,
    repeats: false,
  });

  const schedule = async (title: string, body: string, date: Date) => {
    if (date < new Date()) return; // skip past

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: buildTrigger(date),
    });
  };

  await schedule(
    "Membership Expiring Soon",
    `${name}'s membership expires in 2 days.`,
    twoDaysBefore
  );

  await schedule(
    "Membership Expiring Tomorrow",
    `${name}'s membership expires tomorrow.`,
    oneDayBefore
  );

  await schedule(
    "Membership Expired",
    `${name}'s membership expires today.`,
    expiry
  );
}

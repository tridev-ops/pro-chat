// notifications.js
export const requestNotificationPermission = async () => {
  if (!("Notification" in window)) {
    console.warn("This browser does not support desktop notifications.");
    return false;
  }

  if (Notification.permission === "granted") return true;

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  }

  return false;
};

export const showDesktopNotification = (title:string, body:string, icon = "/logo.png") => {
  if (Notification.permission === "granted" && document.hidden) {
    new Notification(title, {
      body,
      icon,
      silent: false,
    });
  }
};
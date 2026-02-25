interface GetNotificationsParams {
  user: { id: string } | null;
  token: string;
}

export async function getNotificationsService({ user, token }: GetNotificationsParams): Promise<Response | null> {
  if (!user?.id || !token) return null;
  try {
    return await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications?userId=${user.id}&is_read=false`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return null;
  }
}

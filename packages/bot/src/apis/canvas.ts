import { z } from "zod"

const canvasUsersSchema = z.array(
  z.object({
    // id: z.number(),
    name: z.string(),
    // created_at: z.string(),
    // sortable_name: z.string(),
    // short_name: z.string(),
    login_id: z.string(),
  }),
)

const canvasCourseSchema = z.object({
  id: z.number(),
  name: z.string(), // nickname
  original_name: z.string().optional(),
  course_code: z.string(),
  end_at: z
    .string()
    .nullable()
    .transform(x => (x !== null ? new Date(x) : null)),
  enrollments: z.array(
    z.object({
      type: z.string(),
      role: z.string(),
      role_id: z.number(),
      user_id: z.number(),
      enrollment_state: z.string(),
      limit_privileges_to_course_section: z.boolean(),
    }),
  ),
})

export type CanvasUser = z.infer<typeof canvasUsersSchema>[0]

async function fetchCanvas(
  accessToken: string,
  endPoint: `/${string}`,
  {
    searchParams,
    throwOnError,
  }: {
    searchParams?: URLSearchParams
    throwOnError?: boolean
  },
) {
  const query = searchParams !== undefined ? `?${searchParams.toString()}` : ""
  const response = await fetch(
    `https://utk.instructure.com/api/v1${endPoint}${query}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )

  if (throwOnError === true && !response.ok) {
    console.error(response)
    throw new Error(
      `Canvas API request failed: ${response.statusText} (${response.status})`,
    )
  }

  return response
}

export async function verifyCanvasCredentials(
  accessToken: string,
  courseId: string,
): Promise<[boolean, string]> {
  const courseResponse = await fetchCanvas(
    accessToken,
    `/courses/${courseId}`,
    { throwOnError: false },
  )

  switch (courseResponse.status) {
    case 401:
      return [false, "Invalid Access Token"]
    case 404:
      return [false, "Course ID not found"]
    case 403:
      return [false, "You do not have access to this course"]
  }

  if (!courseResponse.ok)
    return [false, `${courseResponse.statusText} (${courseResponse.status})`]

  const courseData = canvasCourseSchema.parse(await courseResponse.json())

  const courseName = courseData.original_name ?? courseData.name

  // Idk if `null` means the course has expired,
  // but I don't want it to fail when it shouldn't
  const isExpired =
    courseData.end_at !== null && courseData.end_at.getTime() < Date.now()

  if (isExpired) return [false, `Course has ended: ${courseName}`]

  const usersResponse = await fetchCanvas(
    accessToken,
    `/courses/${courseId}/users`,
    { throwOnError: false },
  )

  if (!usersResponse.ok)
    return [false, `${courseResponse.statusText} (${courseResponse.status})`]

  const usersData = await usersResponse.json()
  if (!canvasUsersSchema.safeParse(usersData).success)
    return [
      false,
      `Token has invalid permissions. \`login_id\` aka netid is missing from user objects for course: ${courseData.course_code}`,
    ]

  return [true, `${courseName} (code: ${courseData.course_code})`]
}

export async function findCanvasUser(
  canvasAccessToken: string,
  courseId: string,
  netid: string,
): Promise<[CanvasUser | null, string]> {
  // Canvas sends a 400 error if the query is only one character long
  if (netid.length <= 1) return [null, `Search query too short: ${netid}`]

  const response = await fetchCanvas(
    canvasAccessToken,
    `/courses/${courseId}/search_users`,
    {
      searchParams: new URLSearchParams({ search_term: netid }),
    },
  )

  if (!response.ok)
    throw new Error(`${response.statusText} (${response.status})`)

  const data = await response.json()

  const canvasUsers = canvasUsersSchema
    .parse(data)
    .filter(({ login_id }) => login_id == netid)

  if (canvasUsers.length > 1) return [null, `Multiple users found for ${netid}`]
  if (canvasUsers.length === 0) return [null, `No user found for ${netid}`]

  const [student] = canvasUsers

  // Double check the user input matches the netid
  if (student?.login_id !== netid)
    return [null, `Login ID does not match netid: ${netid}`]

  return [student, `Found user "${student.name}" for netid ${netid}`]
}

// const isMain = import.meta.filename === process.argv[1]

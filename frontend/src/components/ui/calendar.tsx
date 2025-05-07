import {
    Box,
    Flex,
    Grid,
    Heading,
    HStack,
    Stack,
    Text,
    VStack,
  } from '@chakra-ui/react'
  import ButtonIcon from './buttonIcon'
  import { Button } from './button'
  import {
    add,
    eachDayOfInterval,
    endOfMonth,
    format,
    isEqual,
    isToday,
    parse,
    startOfToday,
    isSameDay,
    parseISO,
  } from 'date-fns'
  import { useState } from 'react'
  
  // TODO: Meetings should be fetched from the database in a real-world scenario
  const meetings = [
    {
      id: 1,
      name: 'Team Sync',
      startDatetime: `${format(startOfToday(), 'yyyy-MM-dd')}T10:00:00`,
      endDatetime: `${format(startOfToday(), 'yyyy-MM-dd')}T11:00:00`,
    },
    {
      id: 2,
      name: 'Client Call',
      startDatetime: `${format(startOfToday(), 'yyyy-MM-dd')}T14:00:00`,
      endDatetime: `${format(startOfToday(), 'yyyy-MM-dd')}T15:00:00`,
    },
  ]
  
  function Calendar() {
    const today = startOfToday()
    const [selectedDay, setSelectedDay] = useState(today)
    const [currentMonth, setCurrentMonth] = useState(format(today, 'MMM-yyyy'))
    const firstDayCurrentMonth = parse(currentMonth, 'MMM-yyyy', new Date())
  
    const days = eachDayOfInterval({
      start: firstDayCurrentMonth,
      end: endOfMonth(firstDayCurrentMonth),
    })
  
    const previousMonth = () => {
      const firstDayPrevMonth = add(firstDayCurrentMonth, { months: -1 })
      setCurrentMonth(format(firstDayPrevMonth, 'MMM-yyyy'))
    }
  
    const nextMonth = () => {
      const firstDayNextMonth = add(firstDayCurrentMonth, { months: 1 })
      setCurrentMonth(format(firstDayNextMonth, 'MMM-yyyy'))
    }
  
    const selectedDayMeetings = meetings.filter((meeting) =>
      isSameDay(parseISO(meeting.startDatetime), selectedDay)
    )
  
    return (
      <Box p={4} fontSize="sm" fontFamily="menu" className="card-root" bg={"white"} _hover={
           { transform: "none",
            boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
      }}>
        <Flex direction="column" maxW="3xl" w="100%" mx="auto" gap={2} >
          <Box flex="1">
            <Flex justify="space-between" align="center" mb={4}>
              <Heading size="md" fontFamily="menu" fontWeight="normal">
                {format(firstDayCurrentMonth, 'MMMM yyyy')}
              </Heading>
              <HStack>
                <ButtonIcon
                  aria-label="Previous month"
                  icon="/assets/icons/Previous.svg"
                  alt="Previous month"
                  onClick={previousMonth}
                  size={15}
                />
                <ButtonIcon
                  aria-label="Next month"
                  icon="/assets/icons/Next.svg"
                  alt="Next month"
                  onClick={nextMonth}
                  size={15}
                />
              </HStack>
            </Flex>
  
            <Grid
              templateColumns="repeat(7, 1fr)"
              textAlign="center"
              color="gray.500"
              fontSize="sm"
            >
              <Text>SUN</Text>
              <Text>MON</Text>
              <Text>TUE</Text>
              <Text>WED</Text>
              <Text>THU</Text>
              <Text>FRI</Text>
              <Text>SAT</Text>
            </Grid>
  
            <Grid templateColumns="repeat(7, 1fr)" gap={0.5} mt={2}>
              {days.map((day) => {
                const isSelected = isEqual(day, selectedDay)
                const hasMeetings = meetings.some((meeting) =>
                  isSameDay(parseISO(meeting.startDatetime), day)
                )
  
                return (
                  <VStack key={day.toString()} fontFamily="menu">
                    <Button
                      size="sm"
                      variant={isSelected ? 'solid' : 'ghost'}
                      colorScheme={
                        isToday(day) ? 'red' : isSelected ? 'gray' : 'blackAlpha'
                      }
                      onClick={() => setSelectedDay(day)}
                      rounded="full"
                      highlightSelectedShortText
                      isSelected={isSelected}
                      fontFamily="menu"
                      fontWeight="normal"
                      color={isSelected ? 'white' : 'ui.grey2'}
                    >
                      {format(day, 'd')}
                    </Button>
  
                    {hasMeetings && (
                      <Box w={1} h={1} bg="teal" rounded="full" />
                    )}
                  </VStack>
                )
              })}
            </Grid>
          </Box>
  
          {/* Meeting List */}
          <Box flex="1">
            <Heading size="lg" mb={4} fontFamily="menu" fontWeight="normal">
              Schedule for {format(selectedDay, 'MMM dd, yyyy')}
            </Heading>
  
            <Stack>
              {selectedDayMeetings.length > 0 ? (
                selectedDayMeetings.map((meeting) => (
                  <Meeting meeting={meeting} key={meeting.id} />
                ))
              ) : (
                <Text>No meetings for today.</Text>
              )}
            </Stack>
          </Box>
        </Flex>
      </Box>
    )
  }
  
  interface MeetingProps {
    id: number
    name: string
    startDatetime: string
    endDatetime: string
  }
  
  function Meeting({ meeting }: { meeting: MeetingProps }) {
    const startDateTime = parseISO(meeting.startDatetime)
    const endDateTime = parseISO(meeting.endDatetime)
  
    return (
        <Flex
        direction="column"
        align="flex-start"
        justify="center"
        height="77px"
        p="15px 17px"
        gap="2px"
        borderRadius="10px"
        bg="rgba(125, 226, 201, 0.20)"
        alignSelf="stretch"
      >
  <Flex direction="row" justify="space-between"  align="center"  w="100%">
  <Flex direction="row" align="center" gap={2}>
    <Box as="span" display="flex" alignItems="center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="10"
        height="10"
        viewBox="0 0 10 10"
        fill="none"
      >
        <circle cx="5" cy="5" r="3.5" stroke="#7DE2C9" strokeWidth="3" />
      </svg>
    </Box>
    <Text fontSize="sm" color="gray.600" fontFamily="menu">
      {format(startDateTime, 'h:mm a')} - {format(endDateTime, 'h:mm a')}
    </Text>
  </Flex>

  {/* Interview button */}
  <ButtonIcon
    icon="/assets/icons/three_dots.svg"
    alt="Interview Options"
    onClick={() => {
      // TODO: push id from backend
     // router.push("/interview/123");
    }}
    bg="transparent"
    hoverBg="transparent"
    size={24}

  />
</Flex>


        <Text fontFamily="menu" fontWeight={"bold"}>
          {meeting.name}
        </Text>
        
      </Flex>
    )
  }
  
  export default Calendar
  
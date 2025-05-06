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
  } from 'date-fns'
  import { useState } from 'react'

  
    //  special days will be fetched from the backend and will be the days where we have programmed meetings
  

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
  {/*
    const selectedDayMeetings = meetings.filter((meeting) =>
      isSameDay(parseISO(meeting.startDatetime), selectedDay)
    )
  */}
    return (
      <Box p={8} fontSize="sm" fontFamily="menu" className='card-root' padding={2}>
<Flex direction="column" maxW="3xl" w="100%" mx="auto" gap={2}>
<Box flex="1">
            <Flex justify="space-between" align="center" mb={4}>
              <Heading size="md" fontFamily={'menu'} fontWeight={'normal'}>{format(firstDayCurrentMonth, 'MMMM yyyy')}</Heading>
              <HStack>
                <ButtonIcon
                  aria-label="Previous month"
                  icon="/assets/icons/Previous.svg"
                alt='Previous month'
                  onClick={previousMonth}
                  size={15}
                />
                <ButtonIcon
                  aria-label="Next month"
                  icon="/assets/icons/Next.svg"
                    alt='Next month'
                  onClick={nextMonth}
                  size={15}
                />
              </HStack>
            </Flex>
  
            <Grid templateColumns="repeat(7, 1fr)" textAlign="center" color="gray.500" fontSize="sm">
              <Text>SUN</Text><Text>MON</Text><Text>TUE</Text><Text>WED</Text><Text>THU</Text><Text>FRI</Text><Text>SAT</Text>
            </Grid>
  
            <Grid templateColumns="repeat(7, 1fr)" gap={0.5} mt={2}>
              {days.map((day) => {
                const isSelected = isEqual(day, selectedDay)
                //const hasMeetings = meetings.some((meeting) =>
                  //isSameDay(parseISO(meeting.startDatetime), day)
              //  )
                return (
                  <VStack key={day.toString()} fontFamily="menu">
                 <Button
  size="sm"
  variant={isSelected ? 'solid' : 'ghost'}
  colorScheme={isToday(day) ? 'red' : isSelected ? 'gray' : 'blackAlpha'}
  onClick={() => setSelectedDay(day)}
  rounded="full"
  highlightSelectedShortText
  isSelected={isSelected}
  fontFamily={'menu'}
  fontWeight={'normal'}
  color={isSelected ? 'white' : 'ui.grey2'}
>
  {format(day, 'd')}
</Button>



                 {/*}   {hasMeetings && (*/}    
                      <Box w={1} h={1} bg="blue.400" rounded="full" />
                    {/*}   )}*/}   
                  </VStack>
                )
              })}
            </Grid>
          </Box>
  
          {/* Meeting List */}
          <Box flex="1">
            <Heading size="md" mb={4}>
              Schedule for {format(selectedDay, 'MMM dd, yyyy')}
            </Heading>
  
            <Stack >
             {/* {selectedDayMeetings.length > 0 ? (
                selectedDayMeetings.map((meeting) => (
                  <Meeting meeting={meeting} key={meeting.id} />
                ))
              ) : (*/}
                <Text>No meetings for today.</Text>
              {/* )} */}
            </Stack>
          </Box>
        </Flex>
      </Box>
    )
  }
  /*
  interface MeetingProps {
    id: number
    name: string
    imageUrl: string
    startDatetime: string
    endDatetime: string
  }

  function Meeting({ meeting }: { meeting: MeetingProps }) {
    const startDateTime = parseISO(meeting.startDatetime)
    const endDateTime = parseISO(meeting.endDatetime)
  
    return (
      <Flex
        align="center"
        p={3}
        borderRadius="md"
        _hover={{ bg: 'gray.100' }}
        justify="space-between"
        borderWidth={1}
      >
        <Flex align="center" gap={4}>
          <Image src={meeting.imageUrl} alt="" boxSize="40px" rounded="full" />
          <Box>
            <Text fontWeight="medium">{meeting.name}</Text>
            <Text fontSize="sm" color="gray.500">
              {format(startDateTime, 'h:mm a')} - {format(endDateTime, 'h:mm a')}
            </Text>
          </Box>
        </Flex>
  
      </Flex>
    )
  }*/
  
  export default Calendar
  
'use client';
import { Box } from '@chakra-ui/react';
import Kanban from 'views/admin/kanban/Kanban';

export default function KanbanPage() {
  return (
    <Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
      <Kanban />
    </Box>
  );
}

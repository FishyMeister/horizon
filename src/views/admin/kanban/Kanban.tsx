'use client';
import {
  Badge,
  Box,
  Button,
  Flex,
  Icon,
  IconButton,
  Image,
  Input,
  SimpleGrid,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import Card from 'components/card/Card';
import React, { useEffect, useState } from 'react';
import { MdAdd, MdClose } from 'react-icons/md';
import Nft1 from 'img/nfts/Nft1.png';
import Nft3 from 'img/nfts/Nft3.png';

type Status = 'Pending' | 'Updates' | 'Done' | 'Errors';
type Task = {
  id: string;
  title: string;
  description: string;
  status: Status;
  image?: string;
};
type ColumnKey = 'backlog' | 'inProgress' | 'done';
type Columns = Record<ColumnKey, Task[]>;

const COLUMN_TITLES: Record<ColumnKey, string> = {
  backlog: 'Backlog',
  inProgress: 'In progress',
  done: 'Done',
};

const STATUS_COLORS: Record<Status, string> = {
  Pending: 'orange',
  Updates: 'blue',
  Done: 'green',
  Errors: 'red',
};

const STORAGE_KEY = 'horizon-kanban';

const initialColumns: Columns = {
  backlog: [
    {
      id: '1',
      title: 'Option to "use local/server version" feature',
      description:
        'It usually displays this message when you close an unsaved page, even when you do it on purpose.',
      status: 'Updates',
    },
    {
      id: '2',
      title: 'Add/modify your own CSS-Selectors',
      description: 'Website Design: the ability to add/modify your own CSS selectors.',
      status: 'Pending',
      image: Nft1.src,
    },
    {
      id: '3',
      title: 'Shortcode for templates to display correctly',
      description: 'Fix the shortcode so templates display correctly on all pages.',
      status: 'Errors',
    },
  ],
  inProgress: [
    {
      id: '4',
      title: 'General ideas to improve "Edit" workflow',
      description: 'Make editing faster and easier.',
      status: 'Pending',
    },
    {
      id: '5',
      title: '[UI Design] - Venus Dashboard Builder',
      description: 'Dashboard builder with dark & light mode and drag & drop.',
      status: 'Updates',
      image: Nft3.src,
    },
  ],
  done: [
    {
      id: '6',
      title: 'Copy/Paste elements between pages',
      description: 'Allow copying elements between pages in the builder.',
      status: 'Done',
    },
    {
      id: '7',
      title: 'Remove a slider from the template',
      description: 'Clean up unused slider sections in the template.',
      status: 'Done',
    },
  ],
};

export default function Kanban() {
  const [columns, setColumns] = useState<Columns>(initialColumns);
  const [dragging, setDragging] = useState<{ id: string; from: ColumnKey } | null>(null);
  const [adding, setAdding] = useState<ColumnKey | null>(null);
  const [newTitle, setNewTitle] = useState('');

  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const subText = useColorModeValue('secondaryGray.600', 'secondaryGray.500');
  const taskBg = useColorModeValue('white', 'navy.700');
  const btnBg = useColorModeValue('secondaryGray.300', 'whiteAlpha.100');
  const borderColor = useColorModeValue('secondaryGray.400', 'whiteAlpha.100');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      setColumns(JSON.parse(saved));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const update = (next: Columns) => {
    setColumns(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const drop = (to: ColumnKey, beforeId?: string) => {
    if (!dragging) return;
    const task = columns[dragging.from].find((t) => t.id === dragging.id);
    setDragging(null);
    if (!task || task.id === beforeId) return;
    const next: Columns = {
      ...columns,
      [dragging.from]: columns[dragging.from].filter((t) => t.id !== task.id),
    };
    const target = [...next[to]];
    const idx = beforeId ? target.findIndex((t) => t.id === beforeId) : -1;
    target.splice(idx < 0 ? target.length : idx, 0, task);
    next[to] = target;
    update(next);
  };

  const addTask = (col: ColumnKey) => {
    const title = newTitle.trim();
    if (title) {
      update({
        ...columns,
        [col]: [
          ...columns[col],
          {
            id: Date.now().toString(),
            title,
            description: '',
            status: col === 'done' ? 'Done' : 'Pending',
          },
        ],
      });
    }
    setNewTitle('');
    setAdding(null);
  };

  const removeTask = (col: ColumnKey, id: string) =>
    update({ ...columns, [col]: columns[col].filter((t) => t.id !== id) });

  return (
    <SimpleGrid columns={{ base: 1, md: 3 }} spacing="20px" alignItems="start">
      {(Object.keys(COLUMN_TITLES) as ColumnKey[]).map((col) => (
        <Card
          key={col}
          p="20px"
          onDragOver={(e: React.DragEvent) => e.preventDefault()}
          onDrop={() => drop(col)}
        >
          <Flex justify="space-between" align="center" mb="20px">
            <Text color={textColor} fontSize="xl" fontWeight="700">
              {COLUMN_TITLES[col]}
            </Text>
            <IconButton
              aria-label="Add task"
              size="sm"
              bg={btnBg}
              icon={<Icon as={MdAdd} color="brand.500" w="20px" h="20px" />}
              onClick={() => setAdding(col)}
            />
          </Flex>
          {columns[col].map((task) => (
            <Box
              key={task.id}
              draggable
              onDragStart={() => setDragging({ id: task.id, from: col })}
              onDragEnd={() => setDragging(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.stopPropagation();
                drop(col, task.id);
              }}
              bg={taskBg}
              border="1px solid"
              borderColor={borderColor}
              borderRadius="16px"
              p="16px"
              mb="16px"
              cursor="grab"
              opacity={dragging?.id === task.id ? 0.5 : 1}
            >
              <Flex justify="space-between" align="start" mb="8px" gap="8px">
                <Text color={textColor} fontWeight="700" fontSize="md">
                  {task.title}
                </Text>
                <Icon
                  as={MdClose}
                  color={subText}
                  cursor="pointer"
                  flexShrink={0}
                  onClick={() => removeTask(col, task.id)}
                />
              </Flex>
              {task.image && (
                <Image src={task.image} alt="" borderRadius="12px" mb="10px" w="100%" />
              )}
              {task.description && (
                <Text color={subText} fontSize="sm" mb="12px">
                  {task.description}
                </Text>
              )}
              <Flex justify="flex-end">
                <Badge
                  colorScheme={STATUS_COLORS[task.status]}
                  borderRadius="8px"
                  px="10px"
                  py="2px"
                >
                  {task.status}
                </Badge>
              </Flex>
            </Box>
          ))}
          {adding === col && (
            <Flex gap="8px">
              <Input
                autoFocus
                size="sm"
                borderRadius="10px"
                placeholder="Task title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask(col)}
              />
              <Button size="sm" variant="brand" onClick={() => addTask(col)}>
                Add
              </Button>
            </Flex>
          )}
        </Card>
      ))}
    </SimpleGrid>
  );
}

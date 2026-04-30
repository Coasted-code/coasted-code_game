import 'dart:math';
import '../models/app_models.dart';

const kRounds = 5;
const kRoundTime = 45; // seconds

/// All 8 puzzles — ported from app/student/games/team-challenge/page.tsx
const kPuzzles = [
  RelayPuzzle(
    id: 0,
    title: 'Check If Even',
    concept: 'Conditionals',
    steps: [
      'Start with a number',
      'Divide the number by 2',
      'Check if the remainder is 0',
      'If yes → the number is even',
      'If no → the number is odd',
      'Output the result',
    ],
  ),
  RelayPuzzle(
    id: 1,
    title: 'Find the Biggest',
    concept: 'Comparisons',
    steps: [
      'Start with three numbers: A, B, C',
      'Compare A and B',
      'Store the larger one as "biggest"',
      'Compare "biggest" with C',
      'Update "biggest" if C is larger',
      'Output "biggest"',
    ],
  ),
  RelayPuzzle(
    id: 2,
    title: 'Make a Sandwich',
    concept: 'Sequencing',
    steps: [
      'Get two slices of bread',
      'Spread butter on one slice',
      'Add your favourite filling',
      'Place the second slice on top',
      'Cut the sandwich in half',
      'Enjoy your sandwich',
    ],
  ),
  RelayPuzzle(
    id: 3,
    title: 'Count Down from 10',
    concept: 'Loops',
    steps: [
      'Set counter to 10',
      'Check if counter is greater than 0',
      'If yes → print the counter',
      'Subtract 1 from the counter',
      'Go back to the check step',
      'If no → print "Blast off!"',
    ],
  ),
  RelayPuzzle(
    id: 4,
    title: 'Login Check',
    concept: 'Logic',
    steps: [
      'Ask user to enter username',
      'Ask user to enter password',
      'Check if username matches stored data',
      'Check if password matches stored data',
      'If both match → grant access',
      'If either fails → show error message',
    ],
  ),
  RelayPuzzle(
    id: 5,
    title: 'Add Up a List',
    concept: 'Loops & Variables',
    steps: [
      'Start with a list of numbers',
      'Set total to 0',
      'Pick the first number in the list',
      'Add that number to total',
      'Move to the next number',
      'Repeat until list is empty, then output total',
    ],
  ),
  RelayPuzzle(
    id: 6,
    title: 'Traffic Light Logic',
    concept: 'Conditionals',
    steps: [
      'Read the current traffic light colour',
      'If colour is red → stop the car',
      'If colour is amber → get ready',
      'If colour is green → go',
      'Wait for the light to change',
      'Repeat the check from the start',
    ],
  ),
  RelayPuzzle(
    id: 7,
    title: 'Sort Two Numbers',
    concept: 'Sorting',
    steps: [
      'Read two numbers: X and Y',
      'Compare X and Y',
      'If X is smaller → print X then Y',
      'If Y is smaller → print Y then X',
      'If they are equal → print "same"',
      'End program',
    ],
  ),
];

/// Seeded LCG shuffle — deterministic per seed, ported from pickPuzzleIndices()
List<int> pickPuzzleIndices(int seed) {
  final pool = List.generate(kPuzzles.length, (i) => i);
  int s = seed;
  for (int i = pool.length - 1; i > 0; i--) {
    s = ((s * 1664525 + 1013904223) & 0xFFFFFFFF).toSigned(32);
    final j = s.abs() % (i + 1);
    final tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.sublist(0, kRounds);
}

/// Generate a random 6-character room code
String genRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  final rng = Random();
  return List.generate(6, (_) => chars[rng.nextInt(chars.length)]).join();
}

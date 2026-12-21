import { describe, expect, it } from 'vitest';
import { isPressRunning, onPress, setPress, togglePress } from './motion';

describe('Press', () => {
  it('tells subscribers about changes, once each, until they unsubscribe', () => {
    const heard: boolean[] = [];
    const unsubscribe = onPress((running) => heard.push(running));
    togglePress();
    setPress(false);
    togglePress();
    unsubscribe();
    togglePress();
    togglePress();
    expect(heard).toEqual([false, true]);
    expect(isPressRunning()).toBe(true);
  });
});

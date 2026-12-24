import assert from 'node:assert';
import { describe, it } from 'node:test';
import { HellogLevel } from './levels.ts';
import {
  HellogColorizeDefaultPlugin,
  HellogJsonDefaultPlugin,
  HellogLineBreakDefaultPlugin,
  HellogLogFormatDefaultPlugin,
  HellogPrettyDefaultPlugin,
} from './plugins.ts';
import type { SerializedError } from './errors.ts';

describe(HellogLogFormatDefaultPlugin.name, () => {
  it("should format a message's content into a log-formatted string", () => {
    const plugin = new HellogLogFormatDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world!',
    };
    const result = plugin.format([source]);

    const message = result.at(0);
    assert.ok(message);

    assert.strictEqual(message?.level, source.level);
    assert.equal(message.meta['foo'], source.meta.foo);
    assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(
      message.content,
      'timestamp="2021-01-01T00:00:00.000Z" level="INFO" message="Hello, world!" foo="bar"',
    );
  });

  it("should format a message's content into a JSON object, handling multiple lines", () => {
    const plugin = new HellogLogFormatDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world! \nThis is a new line.',
    };
    const result = plugin.format([source]);

    const message = result.at(0);
    assert.ok(message);

    assert.strictEqual(message?.level, source.level);
    assert.equal(message.meta['foo'], source.meta.foo);
    assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(
      message.content,
      'timestamp="2021-01-01T00:00:00.000Z" ' +
        'level="INFO" ' +
        'message="Hello, world! \nThis is a new line." ' +
        'foo="bar"',
    );
  });

  it('should remap the keys of the log message', () => {
    const plugin = new HellogLogFormatDefaultPlugin({
      remapKeys: { timestamp: 'ts', level: 'lvl', message: 'msg' },
    });
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world!',
    };
    const result = plugin.format([source]);

    const message = result.at(0);
    assert.ok(message);

    assert.strictEqual(message?.level, source.level);
    assert.equal(message.meta['foo'], source.meta.foo);
    assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(
      message.content,
      'ts="2021-01-01T00:00:00.000Z" lvl="INFO" msg="Hello, world!" foo="bar"',
    );
  });
});

describe(HellogJsonDefaultPlugin.name, () => {
  it("should format a message's content into a JSON object", () => {
    const plugin = new HellogJsonDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world!',
    };
    const result = plugin.format([source]);

    const message = result.at(0);
    assert.ok(message);

    assert.strictEqual(message?.level, source.level);
    assert.equal(message.meta['foo'], source.meta.foo);
    assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(
      message.content,
      '{"level":"INFO","timestamp":"2021-01-01T00:00:00.000Z","content":"Hello, world!","foo":"bar"}',
    );
  });

  it("should format a message's content into a JSON object, handling multiple lines", () => {
    const plugin = new HellogJsonDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world! \nThis is a new line.',
    };
    const result = plugin.format([source]);

    const message = result.at(0);
    assert.ok(message);

    assert.strictEqual(message?.level, source.level);
    assert.equal(message.meta['foo'], source.meta.foo);
    assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(
      message.content,
      '{"level":"INFO","timestamp":"2021-01-01T00:00:00.000Z","content":"Hello, world! \\nThis is a new line.","foo":"bar"}',
    );
  });
});

describe(HellogColorizeDefaultPlugin.name, () => {
  it('should not do anything for INFO level', () => {
    const plugin = new HellogColorizeDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world!',
    };
    const result = plugin.format([source]);

    const message = result.at(0);
    assert.ok(message);

    assert.strictEqual(message?.level, source.level);
    assert.equal(message.meta['foo'], source.meta.foo);
    assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(message.content, source.content);
  });

  it("should apply the correct color code depending on the message's level", () => {
    const plugin = new HellogColorizeDefaultPlugin({ enabled: true });
    const baseSource = {
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world!',
    };

    const sources = [
      { level: HellogLevel.TRACE, ...baseSource },
      { level: HellogLevel.DEBUG, ...baseSource },
      { level: HellogLevel.INFO, ...baseSource },
      { level: HellogLevel.SUCCESS, ...baseSource },
      { level: HellogLevel.WARN, ...baseSource },
      { level: HellogLevel.ERROR, ...baseSource },
    ];

    const results = plugin.format(sources);

    for (const [index, source] of sources.entries()) {
      const message = results.at(index);
      assert.ok(message);

      assert.strictEqual(message?.level, source.level);
      assert.equal(message.meta['foo'], source.meta.foo);
      assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());

      switch (source.level) {
        case HellogLevel.TRACE:
          assert.strictEqual(message.content, '\x1b[37mHello, world!\x1b[0m');
          break;
        case HellogLevel.DEBUG:
          assert.strictEqual(message.content, '\x1b[36mHello, world!\x1b[0m');
          break;
        case HellogLevel.SUCCESS:
          assert.strictEqual(message.content, '\x1b[32mHello, world!\x1b[0m');
          break;
        case HellogLevel.WARN:
          assert.strictEqual(message.content, '\x1b[33mHello, world!\x1b[0m');
          break;
        case HellogLevel.ERROR:
          assert.strictEqual(message.content, '\x1b[31mHello, world!\x1b[0m');
          break;
      }
    }
  });
});

describe(HellogPrettyDefaultPlugin.name, () => {
  it('should format a message into a pretty string', () => {
    const plugin = new HellogPrettyDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world!',
    };
    const result = plugin.format([source]);

    const message = result.at(0);
    assert.ok(message);

    assert.strictEqual(message?.level, source.level);
    assert.equal(message.meta['foo'], source.meta.foo);
    assert.strictEqual(message.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(message.content, '2021-01-01T00:00:00.000Z [INFO] Hello, world!');
  });
});

describe(HellogLineBreakDefaultPlugin.name, () => {
  it('should convert a message with multiple lines into multiple messages', () => {
    const plugin = new HellogLineBreakDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { foo: 'bar' },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Hello, world!\nThis is a new line.',
    };
    const result = plugin.format([source]);

    assert.strictEqual(result.length, 2);

    const message1 = result.at(0);
    assert.ok(message1);

    assert.strictEqual(message1?.level, source.level);
    assert.equal(message1.meta['foo'], source.meta.foo);
    assert.strictEqual(message1.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(message1.content, 'Hello, world!');

    const message2 = result.at(1);
    assert.ok(message2);

    assert.strictEqual(message2?.level, source.level);
    assert.equal(message2.meta['foo'], source.meta.foo);
    assert.strictEqual(message2.timestamp.toISOString(), source.timestamp.toISOString());
    assert.strictEqual(message2.content, 'This is a new line.');
  });
});

describe('HellogColorizeDefaultPlugin TTY detection', () => {
  it('should suppress ANSI when enabled=false', () => {
    const plugin = new HellogColorizeDefaultPlugin({ enabled: false });
    const source = {
      level: HellogLevel.ERROR,
      meta: {},
      timestamp: new Date(),
      content: 'oops',
    };
    const [result] = plugin.format([source]);
    assert.ok(result);
    assert.strictEqual(result.content, 'oops');
  });

  it('should emit ANSI when enabled=true regardless of TTY', () => {
    const plugin = new HellogColorizeDefaultPlugin({ enabled: true });
    const source = {
      level: HellogLevel.ERROR,
      meta: {},
      timestamp: new Date(),
      content: 'oops',
    };
    const [result] = plugin.format([source]);
    assert.ok(result);
    assert.strictEqual(result.content, '\x1b[31moops\x1b[0m');
  });
});

describe('HellogLogFormatDefaultPlugin structured meta', () => {
  it('should stringify non-string meta values', () => {
    const plugin = new HellogLogFormatDefaultPlugin();
    const source = {
      level: HellogLevel.INFO,
      meta: { count: 42, active: true, tags: ['a', 'b'] },
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'msg',
    };
    const [result] = plugin.format([source]);
    assert.ok(result);
    assert.ok(result.content.includes('count="42"'));
    assert.ok(result.content.includes('active="true"'));
    assert.ok(result.content.includes('tags="["a","b"]"'));
  });
});

describe('HellogJsonDefaultPlugin error field', () => {
  it('should include error object when present on message', () => {
    const plugin = new HellogJsonDefaultPlugin();
    const err: SerializedError = { name: 'Error', message: 'boom', stack: 'Error: boom\n  at ...' };
    const source = {
      level: HellogLevel.ERROR,
      meta: {},
      timestamp: new Date('2021-01-01T00:00:00Z'),
      content: 'Error: boom',
      error: err,
    };
    const [result] = plugin.format([source]);
    assert.ok(result);
    const parsed = JSON.parse(result.content) as Record<string, unknown>;
    assert.deepStrictEqual(parsed['error'], err);
  });
});

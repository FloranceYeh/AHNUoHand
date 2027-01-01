/** 运行方式：node --test tools/timetable.test.ts */
import assert from "node:assert/strict";
import test from "node:test";
import { isActive, parseCellText } from "../src/lib/timetable.ts";

test("单个周次和范围混排时，只在指定周次显示课程", () => {
  const [slot] = parseCellText(
    "示例课程 001\n(1,3,5~7周) (800-935) 某楼101 某老师",
    1,
    1,
    2,
  );
  assert.deepEqual(slot.weeks, [1, 3, 5, 6, 7]);
  assert.equal(isActive(slot, 2), false);
  assert.equal(isActive(slot, 6), true);
  assert.equal(slot.place, "某楼101");
  assert.equal(slot.teacher, "某老师");
});

test("同一行的多个周次段独立解析，保留课序号与各段教室", () => {
  const slots = parseCellText(
    "示例课程 029 (第1~3、 5-7周) (8:00-9:35) 甲楼 李老师 (9周) (1-2节) 乙楼 赵老师",
    3,
    1,
    2,
  );
  assert.equal(slots.length, 2);
  assert.equal(slots[0].name, "示例课程");
  assert.equal(slots[0].section, "029");
  assert.deepEqual(slots[0].weeks, [1, 2, 3, 5, 6, 7]);
  assert.equal(slots[0].timeRange, "8:00-9:35");
  assert.equal(slots[0].place, "甲楼");
  assert.deepEqual(slots[1].weeks, [9]);
  assert.equal(slots[1].place, "乙楼");
});

test("多行排课保留每段的范围，重叠周次只出现一次", () => {
  const slots = parseCellText(
    "示例课程 060\n(2周) (950-1125) 甲楼 李老师\n(4-6, 6 ~ 8、10周) (3-4节) 乙楼 赵老师",
    5,
    3,
    2,
  );
  assert.deepEqual(
    slots.map((slot) => slot.weeks),
    [[2], [4, 5, 6, 7, 8, 10]],
  );
  assert.equal(slots[0].teacher, "李老师");
  assert.equal(slots[1].place, "乙楼");
});

test("没有周次标记的课程仍按每周处理", () => {
  const [slot] = parseCellText("示例课程 001", 1, 1, 2);
  assert.deepEqual(slot.weeks, []);
  assert.equal(isActive(slot, 4), true);
});

let nums = [2, 2, 1, 1, 1, 2,2,1];
const n = nums.length;
let max = 0;
let e = 1;

for (i in nums) {
  for (let c = 0; c <= n - 1; c++) {
    if (nums[i] == nums[c + 1] && i != c + 1) {
      e++;
      e > n / 2 && nums[i] > max ? (max = nums[i]) : null;
    }
  }
}
console.log(max);


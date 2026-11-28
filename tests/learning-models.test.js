import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
let vite; let models;
before(async () => {
  vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom'});
  models=await vite.ssrLoadModule('/src/lib/learningModels.ts');
});
after(async () => {await vite?.close();});
const near = (actual,expected) => assert.ok(Math.abs(actual-expected)<1e-9,`${actual} should equal ${expected}`);

test('water reaction conserves atoms and never consumes partial molecules', () => {
  assert.deepEqual(models.waterReaction(6,2),{water:4,hydrogenLeft:2,oxygenLeft:0});
  assert.deepEqual(models.waterReaction(1,5),{water:0,hydrogenLeft:1,oxygenLeft:5});
  for(let hydrogen=0;hydrogen<=10;hydrogen++) for(let oxygen=0;oxygen<=5;oxygen++) {
    const result=models.waterReaction(hydrogen,oxygen);
    assert.equal(result.water*2+result.hydrogenLeft*2,hydrogen*2);
    assert.equal(result.water+result.oxygenLeft*2,oxygen*2);
    assert.ok(result.hydrogenLeft>=0 && result.oxygenLeft>=0);
    assert.equal(result.water%2,0);
  }
});
test('ideal projectile endpoints, apex, range and complementary angles agree', () => {
  const launch=models.projectileModel(20,45,0);
  const apex=models.projectileModel(20,45,0.5);
  const landing=models.projectileModel(20,45,1);
  near(launch.position.x,0);near(launch.position.y,0);
  near(landing.position.x,landing.range);near(landing.position.y,0);
  near(apex.position.y,apex.height);near(launch.range,400/9.81);
  near(models.projectileModel(20,30,1).range,models.projectileModel(20,60,1).range);
  assert.ok(models.projectileModel(20,45,1).range>models.projectileModel(20,30,1).range);
});
test('quadratic graph handles two roots, repeated roots, no real roots and linear limits', () => {
  assert.deepEqual(models.quadraticModel(1,0,-4).roots,[-2,2]);
  assert.deepEqual(models.quadraticModel(1,-2,1).roots,[1]);
  assert.equal(models.quadraticModel(1,0,1).kind,'none');
  assert.equal(models.quadraticModel(0,0,0).kind,'all');
  assert.equal(models.quadraticModel(0,0,2).kind,'none');
  assert.deepEqual(models.quadraticModel(0,2,-4).roots,[2]);
  for (const coefficients of [[1,0,-4],[-1,0,4],[0,2,-4],[0.5,2,-3]]) {
    const model=models.quadraticModel(...coefficients);
    model.roots.forEach(root=>near(model.valueAt(root),0));
  }
  assert.deepEqual(models.quadraticModel(-1,0,4).vertex,{x:0,y:4});
  assert.equal(models.polynomialLabel(0,0,0),'0');
  assert.equal(models.polynomialLabel(0,-1,2),'−x + 2');
});

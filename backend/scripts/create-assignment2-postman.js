import { readFileSync, writeFileSync } from 'node:fs';

const location = file => new URL('../postman/' + file, import.meta.url);
const collection = JSON.parse(readFileSync(location('assignment1.postman_collection.json'), 'utf8'));
collection.info.name = 'COMP3123 Assignment 2 — Employee API';
delete collection.info._postman_id;

const path = '/api/v1/emp/employees';
const sample = JSON.parse(collection.item.find(item => item.name === 'Create Employee A').request.body.raw);
const file = src => ({ key: 'profile_picture', type: 'file', src });
const form = (src, includeFields = true) => ({
  mode: 'formdata',
  formdata: [
    ...(includeFields ? Object.entries(sample).map(([key, value]) => ({ key, value: String(value), type: 'text' })) : []),
    file(src)
  ]
});

function item(name, method, url, status, { token = 'tokenA', body, checks = [], headers = [] } = {}) {
  return {
    name,
    request: {
      method,
      url: '{{baseUrl}}' + url,
      header: [...headers, ...(token ? [{ key: 'Authorization', value: 'Bearer {{' + token + '}}' }] : [])],
      ...(body ? { body } : {})
    },
    event: [{
      listen: 'test',
      script: {
        type: 'text/javascript',
        exec: [`pm.test('Expected HTTP ${status}', () => pm.response.to.have.status(${status}));`, ...checks]
      }
    }]
  };
}

const verifyPicture = "pm.test('Image URL returned', () => pm.expect(pm.response.json().employee.profile_picture).to.match(/^https:\\/\\//));";
const inputs = 'fixtures/';
const goodImage = inputs + 'sample.png';
const newRequests = [
  ...['A', 'B'].map(account => item('Owner-scoped search for User ' + account, 'GET', path + '/search?department=engine&position=developer', 200, {
    token: 'token' + account,
    checks: [`pm.test('Only the owner employee matches', () => pm.expect(pm.response.json().employees.map(e => e._id)).to.eql([pm.collectionVariables.get('eid${account}')]));`]
  })),
  item('Unmatched search', 'GET', path + '/search?department=unmatched', 200, {
    checks: ["pm.test('No matches', () => pm.expect(pm.response.json().employees).to.eql([]));"]
  }),
  item('Reject repeated search field', 'GET', path + '/search?department=a&department=b', 400),
  item('Reject non-image file', 'POST', path, 400, { body: form(inputs + 'rejected.txt') }),
  item('Reject oversized image', 'POST', path, 413, { body: form(inputs + 'oversized.png') }),
  item('Create employee with a profile picture', 'POST', path, 201, {
    body: form(goodImage),
    checks: [verifyPicture, "if (pm.response.code === 201) pm.collectionVariables.set('eidPicture', pm.response.json().employee._id);"]
  }),
  item('Read employee with a profile picture', 'GET', path + '/{{eidPicture}}', 200, { checks: [verifyPicture] }),
  item('Cross-owner image replacement rejected', 'PUT', path + '/{{eidPicture}}', 403, { token: 'tokenB', body: form(goodImage) }),
  item('Replace profile picture with multipart update', 'PUT', path + '/{{eidPicture}}', 200, { body: form(goodImage), checks: [verifyPicture] }),
  item('Legacy standalone profile picture upload', 'POST', path + '/{{eidPicture}}/upload', 200, { body: form(goodImage, false), checks: [verifyPicture] }),
  item('Delete uploaded picture employee', 'DELETE', path + '?eid={{eidPicture}}', 204),
  item('Allowed browser preflight', 'OPTIONS', path, 204, {
    token: null,
    headers: [{ key: 'Origin', value: '{{frontendOrigin}}' }, { key: 'Access-Control-Request-Method', value: 'PUT' }, { key: 'Access-Control-Request-Headers', value: 'Authorization,Content-Type' }],
    checks: ["pm.test('Exact origin allowed', () => pm.expect(pm.response.headers.get('Access-Control-Allow-Origin')).to.eql(pm.variables.get('frontendOrigin')));"]
  }),
  item('Unknown browser origin rejected', 'GET', '/health', 403, {
    token: null,
    headers: [{ key: 'Origin', value: 'https://other.example.test' }]
  })
];

const insertion = collection.item.findIndex(entry => entry.name === 'Delete own employee A');
collection.item.splice(insertion, 0, ...newRequests);
collection.variable.push({ key: 'eidPicture', value: '' }, { key: 'frontendOrigin', value: 'http://localhost:5173' });
writeFileSync(location('assignment2.postman_collection.json'), JSON.stringify(collection, null, 2) + '\n');


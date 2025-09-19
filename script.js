// 1. Firebase에서 필요한 기능들을 가져오기
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, setDoc, collection, onSnapshot, addDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// 2. 본인의 Firebase 프로젝트 설정 값으로 붙여넣기
// (이전에 index.html에 있던 firebaseConfig 객체를 그대로 가져오세요)
    const firebaseConfig = {
        apiKey: "AIzaSyBK_qYxlD_nzsJu9WUPDizYWg_vYBtvcDA",
        authDomain: "purchasingdepartment-17042.firebaseapp.com",
        projectId: "purchasingdepartment-17042",
        storageBucket: "purchasingdepartment-17042.firebasestorage.app",
        messagingSenderId: "988286133120",
        appId: "1:988286133120:web:b734017a15ffdaa1481765",
        measurementId: "G-SNPFLD6VBY"
    };

// 3. Firebase 앱 초기화 및 Firestore 데이터베이스 설정
const app = initializeApp(firebaseConfig);
const db = getFirestore(app); // 데이터베이스를 db라는 이름으로 사용

// Firestore에서 'orders' 컬렉션의 데이터를 실시간으로 가져오는 함수
function fetchOrders() {
  // 'orders' 컬렉션을 참조
  const ordersRef = collection(db, "orders");

  // onSnapshot: 실시간 리스너. 데이터베이스에 변경이 생길 때마다 자동으로 실행됨
  onSnapshot(ordersRef, (snapshot) => {
    // 모든 카드 리스트를 일단 비움
    document.querySelectorAll('.card-list').forEach(list => list.innerHTML = '');

    // snapshot.docs: 컬렉션 안의 모든 문서를 배열 형태로 가져옴
    snapshot.forEach((doc) => {
      // doc.data()는 문서 안의 데이터 (hospitalName, productName 등)
      const orderData = doc.data();
      // doc.id는 문서의 고유 이름 (예: "test-order-01")
      const orderId = doc.id;
      
      // 가져온 데이터로 카드 1개를 만드는 함수를 호출
      renderOrderCard(orderData, orderId);
    });
  });
}

// 주문 데이터 1개를 받아서 HTML 카드로 그려주는 함수
function renderOrderCard(order, id) {
  // 주문의 상태(status)에 따라 어느 칸에 카드를 넣을지 결정
  const targetColumn = document.getElementById(order.status);
  
  if (targetColumn) {
    // 카드 모양의 HTML 요소를 새로 만듦
    const card = document.createElement('div');
    card.className = 'order-card';
    card.setAttribute('data-id', id); // 각 카드의 고유 ID를 HTML 속성으로 저장

    // 카드에 표시될 내용 (HTML)
    card.innerHTML = `
      <h4>${order.hospitalName}</h4>
      <p>${order.productName} (수량: ${order.quantity})</p>
    `;

    // 결정된 칸(column)에 새로 만든 카드를 추가
    targetColumn.appendChild(card);
  }
}

// --- [실시간 가져오기 기능 실행!] ---
// 페이지가 로드되면 fetchOrders 함수를 실행해서 데이터를 화면에 표시
fetchOrders();

// HTML에서 form과 input 요소들을 가져오기
const addOrderForm = document.getElementById('add-order-form');
const hospitalNameInput = document.getElementById('hospital-name');
const productNameInput = document.getElementById('product-name');
const quantityInput = document.getElementById('quantity');

// 폼(Form)에서 'submit' 이벤트가 발생했을 때 (주문 추가 버튼 클릭 시)
addOrderForm.addEventListener('submit', async (event) => {
  // 폼의 기본 동작(페이지 새로고침)을 막음
  event.preventDefault();

  try {
    // 입력된 값들을 가져옴
    const hospitalName = hospitalNameInput.value;
    const productName = productNameInput.value;
    const quantity = Number(quantityInput.value); // 숫자로 변환

    // Firestore 'orders' 컬렉션에 새로운 문서를 추가
    // addDoc은 문서 ID를 자동으로 생성해줍니다.
    await addDoc(collection(db, "orders"), {
      hospitalName: hospitalName,
      productName: productName,
      quantity: quantity,
      status: "new-orders", // 새 주문은 항상 '신규 접수' 상태
      timestamp: new Date()
    });

    // 입력 폼 비우기
    addOrderForm.reset();
    console.log("새 주문이 성공적으로 추가되었습니다.");

  } catch (e) {
    console.error("주문 추가 중 오류 발생: ", e);
  }
});
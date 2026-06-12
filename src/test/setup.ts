import '@testing-library/jest-dom'

// jsdom は scrollIntoView を実装していないためスタブを追加する
window.HTMLElement.prototype.scrollIntoView = function () {}

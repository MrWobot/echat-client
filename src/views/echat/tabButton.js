import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import './tabButton.scss';
export default function tabButton(img, imgHover, className, callback, disposes, text, useMouseDown){
	const element = _createImageHoverTextButton(img, imgHover, className, callback, disposes, text, useMouseDown);
	element.classList.add('tab-button');
	return element;
}
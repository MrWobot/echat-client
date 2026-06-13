import _createImagesHoverButton from '../ui_core/_createImagesHoverButton';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
import isNullOrUndefined from '../core/isNullOrUndefined';
import E from '../ui_core/E';
import DynamicIcon from '../ui_core/DynamicIcon';
import _createMultipleStateImg from '../ui_core/_createMultipleStateImg';
import PageKeys from '../core/PageKeys';
export default function _createImageHoverNotificationTextButton(img, imgHover, imgNotification,
	me, model, propertyNameHasNotification, className, callback, disposes, text, useMouseDown){
	if(isNullOrUndefined(propertyNameHasNotification))
		throw new Error('propertyNameHasNotification');
	let entered = false, bindingHasNotification;
	const buttonElement = document.createElement('button');
	buttonElement.classList.add('image-hover-text-button');
	let hovering = false;
	let disposeEnterKeyRegistration;
	const [imgElement , setImg]= _createMultipleStateImg([img, imgHover, imgNotification], disposes);
	if(Array.isArray(className)){
		className.forEach(c=>buttonElement.classList.add(c));
	}
	else
		buttonElement.classList.add(className);
	const update = ()=>{
		_addElseRemoveClass(bindingHasNotification.get(), 'has-notification', buttonElement);
		if(entered){
			setImg(1);
			return;
		}
		if(bindingHasNotification.get()){
			setImg(2);
			return;
		}
		setImg(0);
	};
	if(callback){
		const eventName = useMouseDown?'mousedown':'click';
		buttonElement.addEventListener(eventName, callback);
		disposes.push(()=>{
			buttonElement.removeEventListener(eventName, callback);
		});
	}
	bindingHasNotification = PropertyBindingFactory.standard(me, model, propertyNameHasNotification, update, true);
	const enter = ()=>{
		entered = true;
		update();
		buttonElement.classList.add('hovering');
		if(useMouseDown&&callback){
			if(disposeEnterKeyRegistration){
				disposeEnterKeyRegistration();
			}
			disposeEnterKeyRegistration = PageKeys.instance.registerSpecificKeyDown(13, callback);
		}
	};
	const leave = ()=>{
		entered = false;
		update();
		if(disposeEnterKeyRegistration)
			disposeEnterKeyRegistration();
		buttonElement.classList.remove('hovering');
	};
	buttonElement.addEventListener('mouseenter', enter);
	buttonElement.addEventListener('mouseleave', leave);
	buttonElement.addEventListener('focus', enter);
	buttonElement.addEventListener('blur', leave);
	const textElement = E.div('text');
	textElement.textContent = text;
	const imgWrapperElement = E.div('img-wrapper');
	buttonElement.appendChild(imgWrapperElement);
	imgWrapperElement.appendChild(imgElement);
	buttonElement.appendChild(textElement);
	update();
	return buttonElement;
}
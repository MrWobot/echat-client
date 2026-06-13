import _createImagesHoverButton from '../ui_core/_createImagesHoverButton';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../ui_core/_addElseRemoveClass';
export default function _createImageHoverNotificationButton(img, imgHover, imgHasNotification,
	me, model, propertyNameHasNotification, className, callback, disposes, useMouseDown){
	const [button, setImg] = _createImagesHoverButton([img, imgHover, imgHasNotification], className, callback, disposes, useMouseDown);
	let entered = false, bindingHasNotification;
	const update = ()=>{
		_addElseRemoveClass(bindingHasNotification.get(), 'has-notification', button);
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
	bindingHasNotification = PropertyBindingFactory.standard(me, model, propertyNameHasNotification, update, true);
	const enter = ()=>{
		entered = true;
		update();
	};
	const leave = ()=>{
		entered = false;
		update();
	};
	update();
	button.addEventListener('mouseenter', enter);
	button.addEventListener('mouseleave', leave);
	button.addEventListener('focus', enter);
	button.addEventListener('blur', leave);
	button.classList.add('notification-button');
	return button;
}
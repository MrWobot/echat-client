import eventEnable from '../../core/eventEnable';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import E from '../../ui_core/E';
import MobileCroppingFrame from './MobileCroppingFrame';
import DesktopCroppingFrame from './DesktopCroppingFrame';
import './Cropper.css';
export default function Cropper({aspectRatio, callbackCroppingRectangleChanged}){
	eventEnable(this);
	const self = this;
	const element = E.div('cropper');
	element.classList.add('noselect');
	var imageWidthRaw, imageHeightRaw, imageAspectRatio, 
		img, imgWrapper = E.div('img-wrapper');
	const frame = new (window.isMobile? MobileCroppingFrame:DesktopCroppingFrame)({
		getImageWidth, getImageHeight, aspectRatio, finished
	});
	imgWrapper.appendChild(frame.getElement());
	element.appendChild(imgWrapper);
	this.getElement = function(){return element;};
	function show(){
		element.style.display='flex';
		frame.onShow();
	};
	this.hide = function(){
		element.style.display='none';
	};
	this.setAspectRatio = frame.setAspectRatio;
	this.load = function(imgIn){
		clear();		
		img = imgIn;	
		imageWidthRaw = img.width;
		imageHeightRaw = img.height;
		imageAspectRatio = imageWidthRaw/imageHeightRaw;
		show();
		sizeImage();
		imgWrapper.appendChild(img);
		frame.positionDefault(img.offsetWidth, img.offsetHeight);
		finished();
	};
	this.getCroppingRectangle=function(){
		const position = frame.getPosition();
		const dimensions = frame.getDimensions();
		return {
			iW:img.offsetWidth,
			iH:img.offsetHeight,
			rW:dimensions.width, 
			rH:dimensions.height, 
			rL:position.left,
			rT:position.top
		};
	};
	function finished(){
		if(callbackCroppingRectangleChanged)
			callbackCroppingRectangleChanged(self.getCroppingRectangle());
	}
	function getImageWidth(){
		return imgWrapper.getBoundingClientRect().width;
	}
	function getImageHeight(){
		return imgWrapper.getBoundingClientRect().height;
	}
	function clear(){
		if(img)
		{
			imgWrapper.removeChild(img);
		}
		img=null;
	}
	function sizeImage(){
		var myAspectRatio = getMyAspectRatio();
		if(myAspectRatio>imageAspectRatio) 
			sizeImageConstrainedByHeight();
		else 
			sizeImageConstrainedByWidth(myAspectRatio);
	}
	function sizeImageConstrainedByHeight(){
		var height = getMyHeight();
		var width = imageAspectRatio * height;
		setImageWidthHeight(width, height);	
	}
	function sizeImageConstrainedByWidth(){
		var width = getMyWidth();
		var height = width / imageAspectRatio;
		setImageWidthHeight(width, height);	
	}
	function setImageWidthHeight(width, height){
		imgWrapper.style.width = String(width)+'px';
		imgWrapper.style.height = String(height)+'px';
		var myWidth = getMyWidth();
		var myHeight = getMyHeight();
		var verticalMargin = (myHeight-height)/2;
		var horizontalMargin = (myWidth-width)/2;
		imgWrapper.style.marginTop=String(verticalMargin)+'px';
		imgWrapper.style.marginLeft=String(horizontalMargin)+'px';
	}
	function getMyAspectRatio(){return element.offsetWidth/element.offsetHeight;}
	function getMyHeight(){return element.offsetHeight;}
	function getMyWidth(){return element.offsetWidth;}
}
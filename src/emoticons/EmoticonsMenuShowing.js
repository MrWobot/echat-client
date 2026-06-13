const EmoticonsMenuShowing = {
	Emoticons:'emoticons',
	Gifs:'gifs'
};
EmoticonsMenuShowing.getClassName=function(value){
	return `${value}-showing`;
};
export default EmoticonsMenuShowing;